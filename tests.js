/**
 * Модульные тесты для системы поиска с автодополнением
 * 
 * © 2024 Igor Silin. Все права защищены.
 */

const { TrieNode, Trie, PriorityQueue, SearchSystem } = require('./search_system.js');

/**
 * Класс для запуска и отчетности тестов
 */
class TestRunner {
    constructor() {
        this.totalTests = 0;
        this.passedTests = 0;
        this.failedTests = [];
    }

    /**
     * Запускает тест и записывает результат
     * @param {string} testName - название теста
     * @param {Function} testFunction - функция теста
     */
    runTest(testName, testFunction) {
        this.totalTests++;
        try {
            testFunction();
            console.log(`✅ ${testName}`);
            this.passedTests++;
        } catch (error) {
            console.log(`❌ ${testName}: ${error.message}`);
            this.failedTests.push({ name: testName, error: error.message });
        }
    }

    /**
     * Проверяет условие и выбрасывает ошибку если оно ложно
     * @param {boolean} condition - условие для проверки
     * @param {string} message - сообщение об ошибке
     */
    assert(condition, message) {
        if (!condition) {
            throw new Error(message);
        }
    }

    /**
     * Проверяет равенство двух значений
     * @param {*} actual - фактическое значение
     * @param {*} expected - ожидаемое значение
     * @param {string} message - сообщение об ошибке
     */
    assertEqual(actual, expected, message) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            throw new Error(`${message}. Ожидалось: ${JSON.stringify(expected)}, получено: ${JSON.stringify(actual)}`);
        }
    }

    /**
     * Выводит итоговый отчет о тестировании
     */
    printReport() {
        console.log('\n' + '='.repeat(50));
        console.log('ОТЧЕТ О ТЕСТИРОВАНИИ');
        console.log('='.repeat(50));
        console.log(`Всего тестов: ${this.totalTests}`);
        console.log(`Пройдено: ${this.passedTests}`);
        console.log(`Провалено: ${this.failedTests.length}`);
        console.log(`Успешность: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`);
        
        if (this.failedTests.length > 0) {
            console.log('\nПровалившиеся тесты:');
            this.failedTests.forEach(test => {
                console.log(`- ${test.name}: ${test.error}`);
            });
        }
        console.log('='.repeat(50));
    }
}

/**
 * Тесты для класса TrieNode
 */
function testTrieNode(runner) {
    console.log('\n--- Тестирование TrieNode ---');
    
    runner.runTest('TrieNode: создание узла', () => {
        const node = new TrieNode();
        runner.assert(typeof node.children === 'object', 'children должен быть объектом');
        runner.assert(node.is_end === false, 'is_end должен быть false по умолчанию');
        runner.assert(node.frequency === 0, 'frequency должен быть 0 по умолчанию');
        runner.assert(node.word === null, 'word должен быть null по умолчанию');
    });
}

/**
 * Тесты для класса Trie
 */
function testTrie(runner) {
    console.log('\n--- Тестирование Trie ---');
    
    runner.runTest('Trie: создание дерева', () => {
        const trie = new Trie();
        runner.assert(trie.root instanceof TrieNode, 'root должен быть экземпляром TrieNode');
    });
    
    runner.runTest('Trie: вставка и поиск слова', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        runner.assert(trie.search('apple'), 'слово apple должно быть найдено');
        runner.assert(!trie.search('app'), 'префикс app не должен быть найден как слово');
        runner.assert(!trie.search('application'), 'несуществующее слово не должно быть найдено');
    });
    
    runner.runTest('Trie: автодополнение', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        trie.insert('application', 5);
        trie.insert('app', 3);
        
        const results = trie.autocomplete('app');
        runner.assertEqual(results, ['apple', 'application', 'app'], 'автодополнение должно вернуть слова по частоте');
    });
    
    runner.runTest('Trie: автодополнение с пустым результатом', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        
        const results = trie.autocomplete('xyz');
        runner.assertEqual(results, [], 'автодополнение для несуществующего префикса должно вернуть пустой массив');
    });
    
    runner.runTest('Trie: удаление слова', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        trie.insert('app', 5);
        
        runner.assert(trie.search('apple'), 'слово apple должно существовать до удаления');
        runner.assert(trie.delete('apple'), 'удаление apple должно быть успешным');
        runner.assert(!trie.search('apple'), 'слово apple не должно существовать после удаления');
        runner.assert(trie.search('app'), 'слово app должно остаться после удаления apple');
    });
    
    runner.runTest('Trie: удаление несуществующего слова', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        
        runner.assert(!trie.delete('banana'), 'удаление несуществующего слова должно вернуть false');
    });
}

/**
 * Тесты для класса PriorityQueue
 */
function testPriorityQueue(runner) {
    console.log('\n--- Тестирование PriorityQueue ---');
    
    runner.runTest('PriorityQueue: создание очереди', () => {
        const pq = new PriorityQueue();
        runner.assert(pq.isEmpty(), 'новая очередь должна быть пустой');
        runner.assertEqual(pq.size(), 0, 'размер новой очереди должен быть 0');
    });
    
    runner.runTest('PriorityQueue: добавление и извлечение элементов', () => {
        const pq = new PriorityQueue();
        
        pq.enqueue('низкий приоритет', 0);
        pq.enqueue('высокий приоритет', 1);
        pq.enqueue('средний приоритет', 0);
        
        runner.assertEqual(pq.size(), 3, 'размер очереди должен быть 3');
        
        const first = pq.dequeue();
        runner.assertEqual(first, 'высокий приоритет', 'первым должен быть элемент с высоким приоритетом');
        
        const second = pq.dequeue();
        runner.assertEqual(second, 'низкий приоритет', 'вторым должен быть первый добавленный элемент с низким приоритетом');
    });
    
    runner.runTest('PriorityQueue: извлечение из пустой очереди', () => {
        const pq = new PriorityQueue();
        const result = pq.dequeue();
        runner.assertEqual(result, null, 'извлечение из пустой очереди должно вернуть null');
    });
}

/**
 * Тесты для класса SearchSystem
 */
function testSearchSystem(runner) {
    console.log('\n--- Тестирование SearchSystem ---');
    
    runner.runTest('SearchSystem: создание системы', () => {
        const system = new SearchSystem();
        runner.assert(system.trie instanceof Trie, 'система должна содержать экземпляр Trie');
        runner.assert(system.priorityQueue instanceof PriorityQueue, 'система должна содержать экземпляр PriorityQueue');
        runner.assertEqual(system.requestCounter, 0, 'счетчик запросов должен быть 0');
    });
    
    runner.runTest('SearchSystem: загрузка словаря', () => {
        const system = new SearchSystem();
        const dictionary = [
            { word: 'apple', frequency: 10 },
            { word: 'banana', frequency: 5 }
        ];
        
        system.loadDictionary(dictionary);
        runner.assert(system.trie.search('apple'), 'слово apple должно быть в системе');
        runner.assert(system.trie.search('banana'), 'слово banana должно быть в системе');
    });
    
    runner.runTest('SearchSystem: добавление и обработка запросов', () => {
        const system = new SearchSystem();
        system.loadDictionary([
            { word: 'apple', frequency: 10 },
            { word: 'application', frequency: 5 }
        ]);
        
        system.addRequest('app', 1, 'vip_user');
        system.addRequest('app', 0, 'regular_user');
        
        runner.assertEqual(system.getStats().queueSize, 2, 'в очереди должно быть 2 запроса');
        
        const result1 = system.processNextRequest();
        runner.assertEqual(result1.userId, 'vip_user', 'первым должен обрабатываться VIP запрос');
        
        const result2 = system.processNextRequest();
        runner.assertEqual(result2.userId, 'regular_user', 'вторым должен обрабатываться обычный запрос');
    });
    
    runner.runTest('SearchSystem: обработка всех запросов', () => {
        const system = new SearchSystem();
        system.loadDictionary([{ word: 'test', frequency: 1 }]);
        
        system.addRequest('t', 0, 'user1');
        system.addRequest('t', 1, 'user2');
        system.addRequest('t', 0, 'user3');
        
        const results = system.processAllRequests();
        runner.assertEqual(results.length, 3, 'должно быть обработано 3 запроса');
        runner.assertEqual(results[0].userId, 'user2', 'первым должен быть VIP пользователь');
    });
}

/**
 * Тест производительности на 10,000 запросов
 */
function performanceTest10K(runner) {
    console.log('\n--- Тест производительности на 10,000 запросов ---');
    
    runner.runTest('Производительность: 10,000 запросов', () => {
        const system = new SearchSystem();
        
        // Создаем большой словарь
        const dictionary = [];
        const words = ['apple', 'application', 'banana', 'book', 'computer', 'data', 'example', 'function'];
        
        for (let i = 0; i < 100; i++) {
            for (let word of words) {
                dictionary.push({
                    word: word + i,
                    frequency: Math.floor(Math.random() * 20) + 1
                });
            }
        }
        
        system.loadDictionary(dictionary);
        
        // Генерируем 10,000 запросов
        const startTime = Date.now();
        
        for (let i = 0; i < 10000; i++) {
            const prefix = words[i % words.length].substring(0, 2);
            const priority = i % 10 === 0 ? 1 : 0; // 10% VIP запросов
            system.addRequest(prefix, priority, `user_${i}`);
        }
        
        const generationTime = Date.now() - startTime;
        
        // Обрабатываем все запросы
        const processingStartTime = Date.now();
        const results = system.processAllRequests();
        const processingTime = Date.now() - processingStartTime;
        
        console.log(`    Генерация 10,000 запросов: ${generationTime}ms`);
        console.log(`    Обработка 10,000 запросов: ${processingTime}ms`);
        console.log(`    Среднее время на запрос: ${(processingTime / 10000).toFixed(3)}ms`);
        
        runner.assertEqual(results.length, 10000, 'должно быть обработано 10,000 запросов');
        runner.assert(processingTime < 10000, 'обработка должна занимать менее 10 секунд');
        
        // Проверяем, что VIP запросы обрабатывались первыми
        let vipCount = 0;
        for (let i = 0; i < Math.min(1000, results.length); i++) {
            if (parseInt(results[i].userId.split('_')[1]) % 10 === 0) {
                vipCount++;
            }
        }
        
        console.log(`    VIP запросов в первой 1000: ${vipCount} из ожидаемых ~100`);
        runner.assert(vipCount > 50, 'большинство VIP запросов должны обрабатываться первыми');
    });
}

/**
 * Главная функция запуска всех тестов
 */
function runAllTests() {
    console.log('🧪 ЗАПУСК МОДУЛЬНЫХ ТЕСТОВ');
    console.log('© 2024 Igor Silin. Все права защищены.\n');
    
    const runner = new TestRunner();
    
    try {
        // Запускаем все группы тестов
        testTrieNode(runner);
        testTrie(runner);
        testPriorityQueue(runner);
        testSearchSystem(runner);
        performanceTest10K(runner);
        
        // Выводим итоговый отчет
        runner.printReport();
        
        if (runner.failedTests.length === 0) {
            console.log('\n🎉 Все тесты пройдены успешно!');
        } else {
            console.log('\n⚠️  Некоторые тесты провалились. Проверьте реализацию.');
        }
        
    } catch (error) {
        console.error('❌ Критическая ошибка при запуске тестов:', error);
    }
}

// Запускаем тесты если файл запущен напрямую
if (require.main === module) {
    runAllTests();
}

module.exports = { runAllTests, TestRunner };
/**
 * Модульные тесты для системы поиска с автодополнением
 * 
 * © 2024 Igor Silin. Все права защищены.
 */

const { TrieNode, Trie, PriorityQueue, SearchSystem } = require('./search_system.js');

/**
 * Класс для запуска и отчетности тестов
 */
class TestRunner {
    constructor() {
        this.totalTests = 0;
        this.passedTests = 0;
        this.failedTests = [];
    }

    /**
     * Запускает тест и записывает результат
     * @param {string} testName - название теста
     * @param {Function} testFunction - функция теста
     */
    runTest(testName, testFunction) {
        this.totalTests++;
        try {
            testFunction();
            console.log(`✅ ${testName}`);
            this.passedTests++;
        } catch (error) {
            console.log(`❌ ${testName}: ${error.message}`);
            this.failedTests.push({ name: testName, error: error.message });
        }
    }

    /**
     * Проверяет условие и выбрасывает ошибку если оно ложно
     * @param {boolean} condition - условие для проверки
     * @param {string} message - сообщение об ошибке
     */
    assert(condition, message) {
        if (!condition) {
            throw new Error(message);
        }
    }

    /**
     * Проверяет равенство двух значений
     * @param {*} actual - фактическое значение
     * @param {*} expected - ожидаемое значение
     * @param {string} message - сообщение об ошибке
     */
    assertEqual(actual, expected, message) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            throw new Error(`${message}. Ожидалось: ${JSON.stringify(expected)}, получено: ${JSON.stringify(actual)}`);
        }
    }

    /**
     * Выводит итоговый отчет о тестировании
     */
    printReport() {
        console.log('\n' + '='.repeat(50));
        console.log('ОТЧЕТ О ТЕСТИРОВАНИИ');
        console.log('='.repeat(50));
        console.log(`Всего тестов: ${this.totalTests}`);
        console.log(`Пройдено: ${this.passedTests}`);
        console.log(`Провалено: ${this.failedTests.length}`);
        console.log(`Успешность: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`);
        
        if (this.failedTests.length > 0) {
            console.log('\nПровалившиеся тесты:');
            this.failedTests.forEach(test => {
                console.log(`- ${test.name}: ${test.error}`);
            });
        }
        console.log('='.repeat(50));
    }
}

/**
 * Тесты для класса TrieNode
 */
function testTrieNode(runner) {
    console.log('\n--- Тестирование TrieNode ---');
    
    runner.runTest('TrieNode: создание узла', () => {
        const node = new TrieNode();
        runner.assert(typeof node.children === 'object', 'children должен быть объектом');
        runner.assert(node.is_end === false, 'is_end должен быть false по умолчанию');
        runner.assert(node.frequency === 0, 'frequency должен быть 0 по умолчанию');
        runner.assert(node.word === null, 'word должен быть null по умолчанию');
    });
}

/**
 * Тесты для класса Trie
 */
function testTrie(runner) {
    console.log('\n--- Тестирование Trie ---');
    
    runner.runTest('Trie: создание дерева', () => {
        const trie = new Trie();
        runner.assert(trie.root instanceof TrieNode, 'root должен быть экземпляром TrieNode');
    });
    
    runner.runTest('Trie: вставка и поиск слова', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        runner.assert(trie.search('apple'), 'слово apple должно быть найдено');
        runner.assert(!trie.search('app'), 'префикс app не должен быть найден как слово');
        runner.assert(!trie.search('application'), 'несуществующее слово не должно быть найдено');
    });
    
    runner.runTest('Trie: автодополнение', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        trie.insert('application', 5);
        trie.insert('app', 3);
        
        const results = trie.autocomplete('app');
        runner.assertEqual(results, ['apple', 'application', 'app'], 'автодополнение должно вернуть слова по частоте');
    });
    
    runner.runTest('Trie: автодополнение с пустым результатом', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        
        const results = trie.autocomplete('xyz');
        runner.assertEqual(results, [], 'автодополнение для несуществующего префикса должно вернуть пустой массив');
    });
    
    runner.runTest('Trie: удаление слова', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        trie.insert('app', 5);
        
        runner.assert(trie.search('apple'), 'слово apple должно существовать до удаления');
        runner.assert(trie.delete('apple'), 'удаление apple должно быть успешным');
        runner.assert(!trie.search('apple'), 'слово apple не должно существовать после удаления');
        runner.assert(trie.search('app'), 'слово app должно остаться после удаления apple');
    });
    
    runner.runTest('Trie: удаление несуществующего слова', () => {
        const trie = new Trie();
        trie.insert('apple', 10);
        
        runner.assert(!trie.delete('banana'), 'удаление несуществующего слова должно вернуть false');
    });
}

/**
 * Тесты для класса PriorityQueue
 */
function testPriorityQueue(runner) {
    console.log('\n--- Тестирование PriorityQueue ---');
    
    runner.runTest('PriorityQueue: создание очереди', () => {
        const pq = new PriorityQueue();
        runner.assert(pq.isEmpty(), 'новая очередь должна быть пустой');
        runner.assertEqual(pq.size(), 0, 'размер новой очереди должен быть 0');
    });
    
    runner.runTest('PriorityQueue: добавление и извлечение элементов', () => {
        const pq = new PriorityQueue();
        
        pq.enqueue('низкий приоритет', 0);
        pq.enqueue('высокий приоритет', 1);
        pq.enqueue('средний приоритет', 0);
        
        runner.assertEqual(pq.size(), 3, 'размер очереди должен быть 3');
        
        const first = pq.dequeue();
        runner.assertEqual(first, 'высокий приоритет', 'первым должен быть элемент с высоким приоритетом');
        
        const second = pq.dequeue();
        runner.assertEqual(second, 'низкий приоритет', 'вторым должен быть первый добавленный элемент с низким приоритетом');
    });
    
    runner.runTest('PriorityQueue: извлечение из пустой очереди', () => {
        const pq = new PriorityQueue();
        const result = pq.dequeue();
        runner.assertEqual(result, null, 'извлечение из пустой очереди должно вернуть null');
    });
}

/**
 * Тесты для класса SearchSystem
 */
function testSearchSystem(runner) {
    console.log('\n--- Тестирование SearchSystem ---');
    
    runner.runTest('SearchSystem: создание системы', () => {
        const system = new SearchSystem();
        runner.assert(system.trie instanceof Trie, 'система должна содержать экземпляр Trie');
        runner.assert(system.priorityQueue instanceof PriorityQueue, 'система должна содержать экземпляр PriorityQueue');
        runner.assertEqual(system.requestCounter, 0, 'счетчик запросов должен быть 0');
    });
    
    runner.runTest('SearchSystem: загрузка словаря', () => {
        const system = new SearchSystem();
        const dictionary = [
            { word: 'apple', frequency: 10 },
            { word: 'banana', frequency: 5 }
        ];
        
        system.loadDictionary(dictionary);
        runner.assert(system.trie.search('apple'), 'слово apple должно быть в системе');
        runner.assert(system.trie.search('banana'), 'слово banana должно быть в системе');
    });
    
    runner.runTest('SearchSystem: добавление и обработка запросов', () => {
        const system = new SearchSystem();
        system.loadDictionary([
            { word: 'apple', frequency: 10 },
            { word: 'application', frequency: 5 }
        ]);
        
        system.addRequest('app', 1, 'vip_user');
        system.addRequest('app', 0, 'regular_user');
        
        runner.assertEqual(system.getStats().queueSize, 2, 'в очереди должно быть 2 запроса');
        
        const result1 = system.processNextRequest();
        runner.assertEqual(result1.userId, 'vip_user', 'первым должен обрабатываться VIP запрос');
        
        const result2 = system.processNextRequest();
        runner.assertEqual(result2.userId, 'regular_user', 'вторым должен обрабатываться обычный запрос');
    });
    
    runner.runTest('SearchSystem: обработка всех запросов', () => {
        const system = new SearchSystem();
        system.loadDictionary([{ word: 'test', frequency: 1 }]);
        
        system.addRequest('t', 0, 'user1');
        system.addRequest('t', 1, 'user2');
        system.addRequest('t', 0, 'user3');
        
        const results = system.processAllRequests();
        runner.assertEqual(results.length, 3, 'должно быть обработано 3 запроса');
        runner.assertEqual(results[0].userId, 'user2', 'первым должен быть VIP пользователь');
    });
}

/**
 * Тест производительности на 10,000 запросов
 */
function performanceTest10K(runner) {
    console.log('\n--- Тест производительности на 10,000 запросов ---');
    
    runner.runTest('Производительность: 10,000 запросов', () => {
        const system = new SearchSystem();
        
        // Создаем большой словарь
        const dictionary = [];
        const words = ['apple', 'application', 'banana', 'book', 'computer', 'data', 'example', 'function'];
        
        for (let i = 0; i < 100; i++) {
            for (let word of words) {
                dictionary.push({
                    word: word + i,
                    frequency: Math.floor(Math.random() * 20) + 1
                });
            }
        }
        
        system.loadDictionary(dictionary);
        
        // Генерируем 10,000 запросов
        const startTime = Date.now();
        
        for (let i = 0; i < 10000; i++) {
            const prefix = words[i % words.length].substring(0, 2);
            const priority = i % 10 === 0 ? 1 : 0; // 10% VIP запросов
            system.addRequest(prefix, priority, `user_${i}`);
        }
        
        const generationTime = Date.now() - startTime;
        
        // Обрабатываем все запросы
        const processingStartTime = Date.now();
        const results = system.processAllRequests();
        const processingTime = Date.now() - processingStartTime;
        
        console.log(`    Генерация 10,000 запросов: ${generationTime}ms`);
        console.log(`    Обработка 10,000 запросов: ${processingTime}ms`);
        console.log(`    Среднее время на запрос: ${(processingTime / 10000).toFixed(3)}ms`);
        
        runner.assertEqual(results.length, 10000, 'должно быть обработано 10,000 запросов');
        runner.assert(processingTime < 10000, 'обработка должна занимать менее 10 секунд');
        
        // Проверяем, что VIP запросы обрабатывались первыми
        let vipCount = 0;
        for (let i = 0; i < Math.min(1000, results.length); i++) {
            if (parseInt(results[i].userId.split('_')[1]) % 10 === 0) {
                vipCount++;
            }
        }
        
        console.log(`    VIP запросов в первой 1000: ${vipCount} из ожидаемых ~100`);
        runner.assert(vipCount > 50, 'большинство VIP запросов должны обрабатываться первыми');
    });
}

/**
 * Главная функция запуска всех тестов
 */
function runAllTests() {
    console.log('🧪 ЗАПУСК МОДУЛЬНЫХ ТЕСТОВ');
    console.log('© 2024 Igor Silin. Все права защищены.\n');
    
    const runner = new TestRunner();
    
    try {
        // Запускаем все группы тестов
        testTrieNode(runner);
        testTrie(runner);
        testPriorityQueue(runner);
        testSearchSystem(runner);
        performanceTest10K(runner);
        
        // Выводим итоговый отчет
        runner.printReport();
        
        if (runner.failedTests.length === 0) {
            console.log('\nВсе тесты пройдены успешно!');
        } else {
            console.log('\n Некоторые тесты провалились. Проверьте реализацию.');
        }
        
    } catch (error) {
        console.error('Критическая ошибка при запуске тестов:', error);
    }
}

// Запускаем тесты если файл запущен напрямую
if (require.main === module) {
    runAllTests();
}

module.exports = { runAllTests, TestRunner };
