function deepClone(value, hash = new WeakMap()) {
  // обработка примитивов
  if (value === null || typeof value !== 'object') {
    return value;
  }

  //обработка циклических ссылок
  //если мы уже встречали этот объект возвращаем его созданную ранее копию
  if (hash.has(value)) {
    return hash.get(value);
  }

  //обработка специальных встроенных типов

  // Date
  if (value instanceof Date) {
    return new Date(value.getTime());
  }

  // RegExp
  if (value instanceof RegExp) {
    return new RegExp(value.source, value.flags);
  }

  // Map
  if (value instanceof Map) {
    const result = new Map();
    hash.set(value, result); // Сохраняем ссылку ДО рекурсии
    value.forEach((val, key) => {
      result.set(deepClone(key, hash), deepClone(val, hash));
    });
    return result;
  }

  // Set
  if (value instanceof Set) {
    const result = new Set();
    hash.set(value, result);
    value.forEach((val) => {
      result.add(deepClone(val, hash));
    });
    return result;
  }

  //обработка массивов и обычных объектов
  //получаем прототип исходного объекта, чтобы сохранить цепочку наследования
  const prototype = Object.getPrototypeOf(value);
  
  //создаем новый объект с тем же прототипом
  const clone = Object.create(prototype);

  //сохраняем связь в WeakMap до начала рекурсии по свойствам.
  hash.set(value, clone);

  //получаем все собственные ключи: строковые, символы и неперечисляемые
  const keys = Reflect.ownKeys(value);

  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    
    if (descriptor) {
      //если свойство имеет значение (data property)
      if ('value' in descriptor) {
        //рекурсивно клонируем значение (включая функции, так как они тоже объекты)
        descriptor.value = deepClone(descriptor.value, hash);
      } 
      //если свойство является геттером/сеттером (accessor property)
      else {
        if (descriptor.get) {
          descriptor.get = deepClone(descriptor.get, hash);
        }
        if (descriptor.set) {
          descriptor.set = deepClone(descriptor.set, hash);
        }
      }
      
      //создаем свойство на новом объекте с теми же атрибутами (writable, enumerable, configurable)
      Object.defineProperty(clone, key, descriptor);
    }
  }

  return clone;
}

// тестики :)
//класс для проверки прототипов
class User {
  constructor(name) {
    this.name = name;
  }
  greet() {
    return `Hello, ${this.name}`;
  }
}

const original = {
  num: 42,
  str: "test",
  bool: true,
  nil: null,
  undef: undefined,
  
  //вложенные структуры
  nested: {
    arr: [1, 2, { deep: "value" }],
    obj: { a: 1 }
  },
  
  //специальные типы
  date: new Date("2023-01-01"),
  regex: /abc/gi,
  map: new Map([["key", { val: 1 }]]),
  set: new Set([1, 2, { obj: true }]),
  
  //функция
  func: function(x) { return x * 2; },
  
  //символ
  [Symbol('secret')]: "hidden value"
};

//добавляем экземпляр класса (проверка прототипа)
original.user = new User("Alice");

//циклическая ссылка: объект ссылается сам на себя
original.self = original;
original.nested.parent = original;

const copy = deepClone(original);

console.log("1. Примитивы скопированы верно:", copy.num === 42 && copy.str === "test");

console.log("2. Изменение копии не ломает оригинал:");
copy.nested.arr[2].deep = "CHANGED";
console.log("   Оригинал:", original.nested.arr[2].deep);
console.log("   Копия:", copy.nested.arr[2].deep);

console.log("3. Циклические ссылки работают:");
console.log("   copy.self === copy:", copy.self === copy);
console.log("   copy.self === original:", copy.self === original);

console.log("4. Специальные типы:");
console.log("   Date:", copy.date instanceof Date && copy.date.getTime() === original.date.getTime());
console.log("   RegExp:", copy.regex instanceof RegExp && copy.regex.source === "abc");
console.log("   Map:", copy.map instanceof Map && copy.map.get("key").val === 1);
console.log("   Set:", copy.set instanceof Set && copy.set.has(1));

console.log("5. Функции скопированы:");
console.log("   Type:", typeof copy.func);
console.log("   Exec:", copy.func(5) === 10);

console.log("6. Символы скопированы:");
const sym = Object.getOwnPropertySymbols(original)[0];

console.log("   Value:", copy[sym] === "hidden value");

console.log("7. Прототипы сохранены:");
console.log("   Instanceof:", copy.user instanceof User);
console.log("   Method:", copy.user.greet() === "Hello, Alice");
