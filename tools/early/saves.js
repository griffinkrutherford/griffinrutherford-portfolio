/* An early build keeps its progress under names of its own, so that it can never change what the regular games have saved. It starts with a copy. */
(function () {
    const own = 'early.', {getItem, setItem, removeItem} = Storage.prototype; let store = null; try { store = window.localStorage; } catch (error) { return; }
    const name = (where, key) => where === store ? own + key : key;
    Storage.prototype.getItem = function (key) { return getItem.call(this, name(this, key)); };
    Storage.prototype.setItem = function (key, value) { setItem.call(this, name(this, key), value); };
    Storage.prototype.removeItem = function (key) { removeItem.call(this, name(this, key)); };
    try {
        if (getItem.call(store, 'early:begun')) return;
        for (const key of Object.keys(store)) if (!key.startsWith('early')) setItem.call(store, own + key, getItem.call(store, key));
        setItem.call(store, 'early:begun', '1');
    } catch (error) { /* storage is full or blocked: this visit begins anew */ }
})();
