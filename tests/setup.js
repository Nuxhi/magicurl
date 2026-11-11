// Base SQLite en mémoire pour les tests : n'altère jamais bd/magicurl.sqlite
process.env.DB_PATH = ':memory:';
process.env.NODE_ENV = 'test';
