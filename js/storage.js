window.storageManager = (function() {
    const memoryStorage = new Map();
    const listeners = new Map();

    function getPrefixedKey(key) {
        return window.AppConfig.STORAGE_PREFIX + key;
    }

    function isLocalStorageAvailable() {
        try {
            const testKey = '__test__';
            localStorage.setItem(testKey, testKey);
            localStorage.removeItem(testKey);
            return true;
        } catch(e) {
            return false;
        }
    }

    const hasLocalStorage = isLocalStorageAvailable();

    function notifyListeners(key, value) {
        if (listeners.has(key)) {
            listeners.get(key).forEach(callback => callback(value));
        }
    }

    return {
        getItem: function(key) {
            const prefixedKey = getPrefixedKey(key);
            if (hasLocalStorage) {
                const item = localStorage.getItem(prefixedKey);
                try {
                    return item ? JSON.parse(item) : null;
                } catch (e) {
                    return item;
                }
            } else {
                return memoryStorage.get(prefixedKey) || null;
            }
        },
        setItem: function(key, val) {
            const prefixedKey = getPrefixedKey(key);
            const stringVal = JSON.stringify(val);
            if (hasLocalStorage) {
                try {
                    localStorage.setItem(prefixedKey, stringVal);
                } catch (e) {
                    console.warn('LocalStorage quota exceeded, falling back to memory');
                    memoryStorage.set(prefixedKey, stringVal);
                }
            } else {
                memoryStorage.set(prefixedKey, stringVal);
            }
            notifyListeners(key, val);
        },
        removeItem: function(key) {
            const prefixedKey = getPrefixedKey(key);
            if (hasLocalStorage) {
                localStorage.removeItem(prefixedKey);
            }
            memoryStorage.delete(prefixedKey);
            notifyListeners(key, null);
        },
        clear: function() {
            if (hasLocalStorage) {
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const k = localStorage.key(i);
                    if (k.startsWith(window.AppConfig.STORAGE_PREFIX)) {
                        keysToRemove.push(k);
                    }
                }
                keysToRemove.forEach(k => localStorage.removeItem(k));
            }
            memoryStorage.clear();
        },
        subscribe: function(key, callback) {
            if (!listeners.has(key)) {
                listeners.set(key, []);
            }
            listeners.get(key).push(callback);
        }
    };
})();
