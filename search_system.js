class TrieNode {
    constructor() {
        this.children = {}; // Дочерние узлы
        this.is_end = false; // Флаг конца слова
        this.frequency = 0; // Счетчик частоты встречаемости
        this.word = null; // Само слово (для удобства)
    }
}


class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    /**
     
     * @param {string} word 
     * @param {number} frequency 
     */
    insert(word, frequency = 1) {
        let node = this.root;
        
       
        for (let char of word.toLowerCase()) {
            if (!node.children[char]) {
                node.children[char] = new TrieNode();
            }
            node = node.children[char];
        }
        
      
        node.is_end = true;
        node.frequency = frequency;
        node.word = word.toLowerCase();
    }

    /**
     
     * @param {string} word 
     * @returns {boolean} 
     */
    search(word) {
        let node = this.root;
        
        for (let char of word.toLowerCase()) {
            if (!node.children[char]) {
                return false;
            }
            node = node.children[char];
        }
        
        return node.is_end;
    }

    /**
     * Находит все слова с заданным префиксом
     * @param {TrieNode} node - текущий узел
     * @param {string} prefix - текущий префикс
     * @param {Array} words - массив найденных слов
     */
    _findAllWords(node, prefix, words) {
        if (node.is_end) {
            words.push({ word: node.word, frequency: node.frequency });
        }
        
        for (let char in node.children) {
            this._findAllWords(node.children[char], prefix + char, words);
        }
    }

    /**
     * Автодополнение: возвращает топ-5 самых частых слов с заданным префиксом
     * @param {string} prefix - префикс для поиска
     * @returns {Array} - массив топ-5 слов
     */
    autocomplete(prefix) {
        let node = this.root;
        
        // Находим узел с заданным префиксом
        for (let char of prefix.toLowerCase()) {
            if (!node.children[char]) {
                return []; // Префикс не найден
            }
            node = node.children[char];
        }
        
        // Собираем все слова с данным префиксом
        const words = [];
        this._findAllWords(node, prefix.toLowerCase(), words);
        
        // Используем max-heap для получения топ-5 слов
        return this._getTopWords(words, 5);
    }

    /**
     * Получает топ-N слов используя max-heap
     * @param {Array} words - массив слов с частотами
     * @param {number} n - количество слов для возврата
     * @returns {Array} - топ-N слов
     */
    _getTopWords(words, n) {
        if (words.length === 0) return [];
        
        // Сортируем по частоте (убывание) и берем первые n
        words.sort((a, b) => b.frequency - a.frequency);
        
        return words.slice(0, n).map(item => item.word);
    }

    /**
     * Удаляет слово из дерева
     * @param {string} word - слово для удаления
     * @returns {boolean} - true если слово было удалено
     */
    delete(word) {
        return this._deleteHelper(this.root, word.toLowerCase(), 0);
    }

    /**
     * Вспомогательный метод для удаления слова
     * @param {TrieNode} node - текущий узел
     * @param {string} word - слово для удаления
     * @param {number} index - текущий индекс в слове
     * @returns {boolean} - можно ли удалить узел
     */
    _deleteHelper(node, word, index) {
        if (index === word.length) {
            // Достигли конца слова
            if (!node.is_end) {
                return false; // Слово не существует
            }
            
            node.is_end = false;
            node.frequency = 0;
            node.word = null;
            
            // Возвращаем true если у узла нет дочерних элементов
            return Object.keys(node.children).length === 0;
        }
        
        const char = word[index];
        const childNode = node.children[char];
        
        if (!childNode) {
            return false; // Слово не существует
        }
        
        const shouldDeleteChild = this._deleteHelper(childNode, word, index + 1);
        
        if (shouldDeleteChild) {
            delete node.children[char];
            
            // Возвращаем true если текущий узел не является концом слова
            // и у него нет дочерних элементов
            return !node.is_end && Object.keys(node.children).length === 0;
        }
        
        return false;
    }
}

/**
 * Очередь с приоритетами для обработки запросов
 */
class PriorityQueue {
    constructor() {
        this.queue = [];
    }

    /**
     * Добавляет запрос в очередь
     * @param {Object} request - объект запроса
     * @param {number} priority - приоритет (чем больше, тем выше приоритет)
     */
    enqueue(request, priority) {
        const item = { request, priority, timestamp: Date.now() };
        
        // Находим правильное место для вставки
        let inserted = false;
        for (let i = 0; i < this.queue.length; i++) {
            if (priority > this.queue[i].priority || 
                (priority === this.queue[i].priority && item.timestamp < this.queue[i].timestamp)) {
                this.queue.splice(i, 0, item);
                inserted = true;
                break;
            }
        }
        
        if (!inserted) {
            this.queue.push(item);
        }
    }

    /**
     * Извлекает запрос с наивысшим приоритетом
     * @returns {Object|null} - запрос или null если очередь пуста
     */
    dequeue() {
        if (this.queue.length === 0) {
            return null;
        }
        return this.queue.shift().request;
    }

    /**
     * Проверяет, пуста ли очередь
     * @returns {boolean}
     */
    isEmpty() {
        return this.queue.length === 0;
    }

    /**
     * Возвращает размер очереди
     * @returns {number}
     */
    size() {
        return this.queue.length;
    }
}

/**
 * Основной класс системы поиска
 */
class SearchSystem {
    constructor() {
        this.trie = new Trie();
        this.priorityQueue = new PriorityQueue();
        this.requestCounter = 0;
    }

    /**
     * Загружает словарь из массива объектов
     * @param {Array} dictionary - массив объектов {word: string, frequency: number}
     */
    loadDictionary(dictionary) {
        console.log('Загружаем словарь...');
        for (let item of dictionary) {
            this.trie.insert(item.word, item.frequency);
        }
        console.log(`Загружено ${dictionary.length} слов`);
    }

    /**
     * Добавляет запрос в очередь обработки
     * @param {string} prefix - префикс для автодополнения
     * @param {number} priority - приоритет запроса (1 - VIP, 0 - обычный)
     * @param {string} userId - ID пользователя
     */
    addRequest(prefix, priority, userId = 'anonymous') {
        const request = {
            id: ++this.requestCounter,
            prefix: prefix,
            userId: userId,
            timestamp: new Date().toISOString()
        };
        
        this.priorityQueue.enqueue(request, priority);
        console.log(`Запрос добавлен: ID=${request.id}, Prefix="${prefix}", Priority=${priority}, User=${userId}`);
    }

    /**
     * Обрабатывает один запрос из очереди
     * @returns {Object|null} - результат обработки или null если очередь пуста
     */
    processNextRequest() {
        const request = this.priorityQueue.dequeue();
        
        if (!request) {
            return null;
        }
        
        const startTime = Date.now();
        const results = this.trie.autocomplete(request.prefix);
        const processingTime = Date.now() - startTime;
        
        const response = {
            requestId: request.id,
            userId: request.userId,
            prefix: request.prefix,
            results: results,
            processingTime: processingTime,
            timestamp: new Date().toISOString()
        };
        
        console.log(`Обработан запрос ID=${request.id}: "${request.prefix}" → [${results.join(', ')}] (${processingTime}ms)`);
        
        return response;
    }

    /**
     * Обрабатывает все запросы в очереди
     * @returns {Array} - массив результатов обработки
     */
    processAllRequests() {
        const results = [];
        
        while (!this.priorityQueue.isEmpty()) {
            const result = this.processNextRequest();
            if (result) {
                results.push(result);
            }
        }
        
        return results;
    }

    /**
     * Удаляет слово из словаря
     * @param {string} word - слово для удаления
     * @returns {boolean} - успешность операции
     */
    deleteWord(word) {
        const success = this.trie.delete(word);
        if (success) {
            console.log(`Слово "${word}" удалено из словаря`);
        } else {
            console.log(`Слово "${word}" не найдено в словаре`);
        }
        return success;
    }

    /**
     * Получает статистику системы
     * @returns {Object} - объект со статистикой
     */
    getStats() {
        return {
            queueSize: this.priorityQueue.size(),
            totalRequests: this.requestCounter,
            timestamp: new Date().toISOString()
        };
    }
}

// Экспорт для использования в Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TrieNode, Trie, PriorityQueue, SearchSystem };
}
class TrieNode {
    constructor() {
        this.children = {};
        this.is_end = false;
        this.frequency = 0;
        this.word = null;
    }
}


class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    insert(word, frequency = 1) {
        let node = this.root;
        for (let char of word.toLowerCase()) {
            if (!node.children[char]) {
                node.children[char] = new TrieNode();
            }
            node = node.children[char];
        }

        node.is_end = true;
        node.frequency = frequency;
        node.word = word.toLowerCase();
    }

    search(word) {
        let node = this.root;
        for (let char of word.toLowerCase()) {
            if (!node.children[char]) {
                return false;
            }
            node = node.children[char];
        }

        return node.is_end;
    }

    _findAllWords(node, prefix, words) {
        if (node.is_end) {
            words.push({ word: node.word, frequency: node.frequency });
        }

        for (let char in node.children) {
            this._findAllWords(node.children[char], prefix + char, words);
        }
    }

    autocomplete(prefix) {
        let node = this.root;
        for (let char of prefix.toLowerCase()) {
            if (!node.children[char]) {
                return [];
            }
            node = node.children[char];
        }

        const words = [];
        this._findAllWords(node, prefix.toLowerCase(), words);
        return this._getTopWords(words, 5);
    }

    _getTopWords(words, n) {
        if (words.length === 0) return [];
        words.sort((a, b) => b.frequency - a.frequency);
        return words.slice(0, n).map(item => item.word);
    }

    delete(word) {
        return this._deleteHelper(this.root, word.toLowerCase(), 0);
    }

    _deleteHelper(node, word, index) {
        if (index === word.length) {
            if (!node.is_end) {
                return false;
            }

            node.is_end = false;
            node.frequency = 0;
            node.word = null;

            return Object.keys(node.children).length === 0;
        }

        const char = word[index];
        const childNode = node.children[char];

        if (!childNode) {
            return false;
        }

        const shouldDeleteChild = this._deleteHelper(childNode, word, index + 1);

        if (shouldDeleteChild) {
            delete node.children[char];
            return !node.is_end && Object.keys(node.children).length === 0;
        }

        return false;
    }
}


class PriorityQueue {
    constructor() {
        this.queue = [];
    }

    enqueue(request, priority) {
        const item = { request, priority, timestamp: Date.now() };
        let inserted = false;
        for (let i = 0; i < this.queue.length; i++) {
            if (priority > this.queue[i].priority ||
                (priority === this.queue[i].priority && item.timestamp < this.queue[i].timestamp)) {
                this.queue.splice(i, 0, item);
                inserted = true;
                break;
            }
        }

        if (!inserted) {
            this.queue.push(item);
        }
    }

    dequeue() {
        if (this.queue.length === 0) {
            return null;
        }
        return this.queue.shift().request;
    }

    isEmpty() {
        return this.queue.length === 0;
    }

    size() {
        return this.queue.length;
    }
}


class SearchSystem {
    constructor() {
        this.trie = new Trie();
        this.priorityQueue = new PriorityQueue();
        this.requestCounter = 0;
    }

    loadDictionary(dictionary) {
        console.log('Загружаем словарь...');
        for (let item of dictionary) {
            this.trie.insert(item.word, item.frequency);
        }
        console.log(`Загружено ${dictionary.length} слов`);
    }

    addRequest(prefix, priority, userId = 'anonymous') {
        const request = {
            id: ++this.requestCounter,
            prefix: prefix,
            userId: userId,
            timestamp: new Date().toISOString()
        };

        this.priorityQueue.enqueue(request, priority);
        console.log(`Запрос добавлен: ID=${request.id}, Prefix="${prefix}", Priority=${priority}, User=${userId}`);
    }

    processNextRequest() {
        const request = this.priorityQueue.dequeue();

        if (!request) {
            return null;
        }

        const startTime = Date.now();
        const results = this.trie.autocomplete(request.prefix);
        const processingTime = Date.now() - startTime;

        const response = {
            requestId: request.id,
            userId: request.userId,
            prefix: request.prefix,
            results: results,
            processingTime: processingTime,
            timestamp: new Date().toISOString()
        };

        console.log(`Обработан запрос ID=${request.id}: "${request.prefix}" → [${results.join(', ')}] (${processingTime}ms)`);

        return response;
    }

    processAllRequests() {
        const results = [];

        while (!this.priorityQueue.isEmpty()) {
            const result = this.processNextRequest();
            if (result) {
                results.push(result);
            }
        }

        return results;
    }

    deleteWord(word) {
        const success = this.trie.delete(word);
        if (success) {
            console.log(`Слово "${word}" удалено из словаря`);
        } else {
            console.log(`Слово "${word}" не найдено в словаре`);
        }
        return success;
    }

    getStats() {
        return {
            queueSize: this.priorityQueue.size(),
            totalRequests: this.requestCounter,
            timestamp: new Date().toISOString()
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TrieNode, Trie, PriorityQueue, SearchSystem };
}

class TrieNode {
    constructor() {
        this.children = {}; // Дочерние узлы
        this.is_end = false; // Флаг конца слова
        this.frequency = 0; // Счетчик частоты встречаемости
        this.word = null; // Само слово (для удобства)
    }
}


class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    /**
     
     * @param {string} word 
     * @param {number} frequency 
     */
    insert(word, frequency = 1) {
        let node = this.root;
        
       
        for (let char of word.toLowerCase()) {
            if (!node.children[char]) {
                node.children[char] = new TrieNode();
            }
            node = node.children[char];
        }
        
      
        node.is_end = true;
        node.frequency = frequency;
        node.word = word.toLowerCase();
    }

    /**
     
     * @param {string} word 
     * @returns {boolean} 
     */
    search(word) {
        let node = this.root;
        
        for (let char of word.toLowerCase()) {
            if (!node.children[char]) {
                return false;
            }
            node = node.children[char];
        }
        
        return node.is_end;
    }

    /**
     * Находит все слова с заданным префиксом
     * @param {TrieNode} node - текущий узел
     * @param {string} prefix - текущий префикс
     * @param {Array} words - массив найденных слов
     */
    _findAllWords(node, prefix, words) {
        if (node.is_end) {
            words.push({ word: node.word, frequency: node.frequency });
        }
        
        for (let char in node.children) {
            this._findAllWords(node.children[char], prefix + char, words);
        }
    }

    /**
     * Автодополнение: возвращает топ-5 самых частых слов с заданным префиксом
     * @param {string} prefix - префикс для поиска
     * @returns {Array} - массив топ-5 слов
     */
    autocomplete(prefix) {
        let node = this.root;
        
        // Находим узел с заданным префиксом
        for (let char of prefix.toLowerCase()) {
            if (!node.children[char]) {
                return []; // Префикс не найден
            }
            node = node.children[char];
        }
        
        // Собираем все слова с данным префиксом
        const words = [];
        this._findAllWords(node, prefix.toLowerCase(), words);
        
        // Используем max-heap для получения топ-5 слов
        return this._getTopWords(words, 5);
    }

    /**
     * Получает топ-N слов используя max-heap
     * @param {Array} words - массив слов с частотами
     * @param {number} n - количество слов для возврата
     * @returns {Array} - топ-N слов
     */
    _getTopWords(words, n) {
        if (words.length === 0) return [];
        
        // Сортируем по частоте (убывание) и берем первые n
        words.sort((a, b) => b.frequency - a.frequency);
        
        return words.slice(0, n).map(item => item.word);
    }

    /**
     * Удаляет слово из дерева
     * @param {string} word - слово для удаления
     * @returns {boolean} - true если слово было удалено
     */
    delete(word) {
        return this._deleteHelper(this.root, word.toLowerCase(), 0);
    }

    /**
     * Вспомогательный метод для удаления слова
     * @param {TrieNode} node - текущий узел
     * @param {string} word - слово для удаления
     * @param {number} index - текущий индекс в слове
     * @returns {boolean} - можно ли удалить узел
     */
    _deleteHelper(node, word, index) {
        if (index === word.length) {
            // Достигли конца слова
            if (!node.is_end) {
                return false; // Слово не существует
            }
            
            node.is_end = false;
            node.frequency = 0;
            node.word = null;
            
            // Возвращаем true если у узла нет дочерних элементов
            return Object.keys(node.children).length === 0;
        }
        
        const char = word[index];
        const childNode = node.children[char];
        
        if (!childNode) {
            return false; // Слово не существует
        }
        
        const shouldDeleteChild = this._deleteHelper(childNode, word, index + 1);
        
        if (shouldDeleteChild) {
            delete node.children[char];
            
            // Возвращаем true если текущий узел не является концом слова
            // и у него нет дочерних элементов
            return !node.is_end && Object.keys(node.children).length === 0;
        }
        
        return false;
    }
}

/**
 * Очередь с приоритетами для обработки запросов
 */
class PriorityQueue {
    constructor() {
        this.queue = [];
    }

    /**
     * Добавляет запрос в очередь
     * @param {Object} request - объект запроса
     * @param {number} priority - приоритет (чем больше, тем выше приоритет)
     */
    enqueue(request, priority) {
        const item = { request, priority, timestamp: Date.now() };
        
        // Находим правильное место для вставки
        let inserted = false;
        for (let i = 0; i < this.queue.length; i++) {
            if (priority > this.queue[i].priority || 
                (priority === this.queue[i].priority && item.timestamp < this.queue[i].timestamp)) {
                this.queue.splice(i, 0, item);
                inserted = true;
                break;
            }
        }
        
        if (!inserted) {
            this.queue.push(item);
        }
    }

    /**
     * Извлекает запрос с наивысшим приоритетом
     * @returns {Object|null} - запрос или null если очередь пуста
     */
    dequeue() {
        if (this.queue.length === 0) {
            return null;
        }
        return this.queue.shift().request;
    }

    /**
     * Проверяет, пуста ли очередь
     * @returns {boolean}
     */
    isEmpty() {
        return this.queue.length === 0;
    }

    /**
     * Возвращает размер очереди
     * @returns {number}
     */
    size() {
        return this.queue.length;
    }
}

/**
 * Основной класс системы поиска
 */
class SearchSystem {
    constructor() {
        this.trie = new Trie();
        this.priorityQueue = new PriorityQueue();
        this.requestCounter = 0;
    }

    /**
     * Загружает словарь из массива объектов
     * @param {Array} dictionary - массив объектов {word: string, frequency: number}
     */
    loadDictionary(dictionary) {
        console.log('Загружаем словарь...');
        for (let item of dictionary) {
            this.trie.insert(item.word, item.frequency);
        }
        console.log(`Загружено ${dictionary.length} слов`);
    }

    /**
     * Добавляет запрос в очередь обработки
     * @param {string} prefix - префикс для автодополнения
     * @param {number} priority - приоритет запроса (1 - VIP, 0 - обычный)
     * @param {string} userId - ID пользователя
     */
    addRequest(prefix, priority, userId = 'anonymous') {
        const request = {
            id: ++this.requestCounter,
            prefix: prefix,
            userId: userId,
            timestamp: new Date().toISOString()
        };
        
        this.priorityQueue.enqueue(request, priority);
        console.log(`Запрос добавлен: ID=${request.id}, Prefix="${prefix}", Priority=${priority}, User=${userId}`);
    }

    /**
     * Обрабатывает один запрос из очереди
     * @returns {Object|null} - результат обработки или null если очередь пуста
     */
    processNextRequest() {
        const request = this.priorityQueue.dequeue();
        
        if (!request) {
            return null;
        }
        
        const startTime = Date.now();
        const results = this.trie.autocomplete(request.prefix);
        const processingTime = Date.now() - startTime;
        
        const response = {
            requestId: request.id,
            userId: request.userId,
            prefix: request.prefix,
            results: results,
            processingTime: processingTime,
            timestamp: new Date().toISOString()
        };
        
        console.log(`Обработан запрос ID=${request.id}: "${request.prefix}" → [${results.join(', ')}] (${processingTime}ms)`);
        
        return response;
    }

    /**
     * Обрабатывает все запросы в очереди
     * @returns {Array} - массив результатов обработки
     */
    processAllRequests() {
        const results = [];
        
        while (!this.priorityQueue.isEmpty()) {
            const result = this.processNextRequest();
            if (result) {
                results.push(result);
            }
        }
        
        return results;
    }

    /**
     * Удаляет слово из словаря
     * @param {string} word - слово для удаления
     * @returns {boolean} - успешность операции
     */
    deleteWord(word) {
        const success = this.trie.delete(word);
        if (success) {
            console.log(`Слово "${word}" удалено из словаря`);
        } else {
            console.log(`Слово "${word}" не найдено в словаре`);
        }
        return success;
    }

    /**
     * Получает статистику системы
     * @returns {Object} - объект со статистикой
     */
    getStats() {
        return {
            queueSize: this.priorityQueue.size(),
            totalRequests: this.requestCounter,
            timestamp: new Date().toISOString()
        };
    }
}

// Экспорт для использования в Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TrieNode, Trie, PriorityQueue, SearchSystem };
}
