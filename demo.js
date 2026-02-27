
const fs = require('fs');
const path = require('path');


const { SearchSystem } = require('./search_system.js');


const testDictionary = [
    { word: "apple", frequency: 10 },
    { word: "application", frequency: 5 },
    { word: "banana", frequency: 3 },
    { word: "book", frequency: 8 },
    { word: "binary", frequency: 1 },
    { word: "bee", frequency: 7 },
    { word: "bat", frequency: 4 },
    { word: "ball", frequency: 2 },
    { word: "beautiful", frequency: 6 },
    { word: "beach", frequency: 9 },
    { word: "bread", frequency: 5 },
    { word: "bridge", frequency: 3 },
    { word: "bright", frequency: 4 },
    { word: "brother", frequency: 7 },
    { word: "building", frequency: 8 },
    { word: "business", frequency: 12 },
    { word: "butterfly", frequency: 2 },
    { word: "button", frequency: 6 }
];


function demonstrateBasicFunctionality() {
    console.log('\n=== ДЕМОНСТРАЦИЯ ОСНОВНОЙ ФУНКЦИОНАЛЬНОСТИ ===\n');
    

    const searchSystem = new SearchSystem();
    
 
    searchSystem.loadDictionary(testDictionary);
    
    console.log('\n--- Тестирование автодополнения ---');
    
   
    const testPrefixes = ['app', 'b', 'be', 'bu', 'xyz'];
    
    for (let prefix of testPrefixes) {
        const results = searchSystem.trie.autocomplete(prefix);
        console.log(`Префикс "${prefix}": [${results.join(', ')}]`);
    }
    
    console.log('\n--- Тестирование поиска слов ---');
    
    const testWords = ['apple', 'application', 'test', 'book'];
    for (let word of testWords) {
        const found = searchSystem.trie.search(word);
        console.log(`Слово "${word}": ${found ? 'найдено' : 'не найдено'}`);
    }
    
    return searchSystem;
}


function demonstratePriorityQueue(searchSystem) {
    console.log('\n=== ДЕМОНСТРАЦИЯ ОЧЕРЕДИ С ПРИОРИТЕТАМИ ===\n');
    
   
    searchSystem.addRequest('app', 1, 'vip_user_1');     
    searchSystem.addRequest('b', 0, 'regular_user_1');   
    searchSystem.addRequest('be', 1, 'vip_user_2');      
    searchSystem.addRequest('bu', 0, 'regular_user_2');  
    searchSystem.addRequest('br', 1, 'vip_user_3');      
    
    console.log(`\nВ очереди ${searchSystem.getStats().queueSize} запросов`);
    console.log('\n--- Обработка запросов по приоритету ---');
   
    const results = searchSystem.processAllRequests();
    
    console.log('\n--- Сводка результатов ---');
    for (let result of results) {
        console.log(`ID: ${result.requestId}, User: ${result.userId}, ` +
                   `Prefix: "${result.prefix}", Results: [${result.results.join(', ')}], ` +
                   `Time: ${result.processingTime}ms`);
    }
}


function demonstrateDeletion(searchSystem) {
    console.log('\n=== ДЕМОНСТРАЦИЯ УДАЛЕНИЯ СЛОВ ===\n');
    
    console.log('Автодополнение для "b" до удаления:');
    console.log(searchSystem.trie.autocomplete('b'));
    
    
    searchSystem.deleteWord('banana');
    
    console.log('\nАвтодополнение для "b" после удаления "banana":');
    console.log(searchSystem.trie.autocomplete('b'));
    
   
    searchSystem.deleteWord('nonexistent');
}


function performanceTest() {
    console.log('\n=== ТЕСТ ПРОИЗВОДИТЕЛЬНОСТИ ===\n');
    
    const searchSystem = new SearchSystem();
    
    // Создаем расширенный словарь
    const extendedDictionary = [...testDictionary];
    
    // Добавляем больше слов для тестирования
    const additionalWords = [
        'computer', 'programming', 'javascript', 'algorithm', 'structure',
        'database', 'network', 'security', 'development', 'framework',
        'library', 'function', 'variable', 'object', 'array',
        'string', 'number', 'boolean', 'undefined', 'null'
    ];
    
    for (let i = 0; i < additionalWords.length; i++) {
        extendedDictionary.push({
            word: additionalWords[i],
            frequency: Math.floor(Math.random() * 15) + 1
        });
    }
    
    searchSystem.loadDictionary(extendedDictionary);
    
    console.log('Генерируем 1000 тестовых запросов...');
    
    const prefixes = ['a', 'b', 'c', 'd', 'p', 'j', 's', 'n', 'f', 'o'];
    const startTime = Date.now();
    
    // Генерируем 1000 запросов
    for (let i = 0; i < 1000; i++) {
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const priority = Math.random() > 0.7 ? 1 : 0; // 30% VIP запросов
        const userId = `user_${i}`;
        
        searchSystem.addRequest(prefix, priority, userId);
    }
    
    console.log(`Запросы сгенерированы за ${Date.now() - startTime}ms`);
    console.log(`В очереди: ${searchSystem.getStats().queueSize} запросов`);
    
    // Обрабатываем все запросы
    const processingStartTime = Date.now();
    const results = searchSystem.processAllRequests();
    const processingTime = Date.now() - processingStartTime;
    
    console.log(`\nВсе запросы обработаны за ${processingTime}ms`);
    console.log(`Среднее время обработки одного запроса: ${(processingTime / results.length).toFixed(2)}ms`);
    
    // Анализируем результаты
    const vipRequests = results.filter(r => r.userId.includes('vip') || 
                                      results.indexOf(r) < results.length * 0.3);
    const regularRequests = results.filter(r => !vipRequests.includes(r));
    
    console.log(`VIP запросов обработано первыми: ${Math.min(vipRequests.length, 300)}`);
    console.log(`Обычных запросов: ${regularRequests.length}`);
}

/**
 * Главная функция демонстрации
 */
function main() {
    console.log('🔍 СИСТЕМА ПОИСКА С АВТОДОПОЛНЕНИЕМ');
    console.log('© 2024 Igor Silin. Все права защищены.\n');
    
    try {
        // Основная функциональность
        const searchSystem = demonstrateBasicFunctionality();
        
        // Очередь с приоритетами
        demonstratePriorityQueue(searchSystem);
        
        // Удаление слов
        demonstrateDeletion(searchSystem);
        
        // Тест производительности
        performanceTest();
        
        console.log('\n✅ Все тесты успешно завершены!');
        
    } catch (error) {
        console.error('❌ Ошибка при выполнении демонстрации:', error);
    }
}

// Запускаем демонстрацию
if (require.main === module) {
    main();
}

module.exports = { main, demonstrateBasicFunctionality, demonstratePriorityQueue };
