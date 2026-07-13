/* Calculator registry — initializes CalcRegistry and loads all calculator modules.
   Classic script (no ES modules) so it works on file:// and on Vercel. */
(function (w) {
  // Create the registry that each calculator module registers into.
  w.CalcRegistry = {
    _items: [],
    register(def) { this._items.push(def); },
    get all() { return this._items; },
  };
})(window);