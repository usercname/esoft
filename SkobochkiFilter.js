function isValid(s) {
    //стек для хранения открывающих скобок
    const stack = [];
    
    //карта соответствия закрывающих скобок открывающим
    //ключ - закрывающая, Значение - открывающая
    const map = {
        ')': '(',
        '}': '{',
        ']': '['
    };

    for (let char of s) {
        //если текущий символ есть в ключах карты (значит это закрывающая скобка)
        if (map[char]) {
            //достаем верхний элемент из стека. 
            //если стек пуст, подставим '#' (любой символ, которого нет в значениях map)
            const topElement = stack.length === 0 ? '#' : stack.pop();

            //если пара не совпала
            if (map[char] !== topElement) {
                return false;
            }
        } else {
            //если это открывающая скобка, просто кладем в стек
            stack.push(char);
        }
    }

    //если стек пуст - все хорошо, иначе остались незакрытые скобки
    return stack.length === 0;
}

console.log(isValid("()"));       //true
console.log(isValid("()[]{}"));   //true
console.log(isValid("(]"));       //false
console.log(isValid("([)]"));     //false
console.log(isValid("{[]}"));     //true
console.log(isValid(""));         //true
console.log(isValid("(("));       //false
console.log(isValid("())"));      //false
