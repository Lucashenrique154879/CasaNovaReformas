var e = Object.create,
    t = Object.defineProperty,
    n = Object.getOwnPropertyDescriptor,
    r = Object.getOwnPropertyNames,
    i = Object.getPrototypeOf,
    a = Object.prototype.hasOwnProperty,
    o = (e, t) => () => (t || (e((t = {
        exports: {}
    }).exports, t, t.exports), e = null), t.exports),
    s = (e, n) => {
        let r = Object.setPrototypeOf({}, null);
        for (var i in e) t(r, i, {
            get: e[i],
            enumerable: !0
        });
        return n & 1 || t(r, Symbol.toStringTag, {
            value: `Module`
        }), n & 2 ? r : Object.preventExtensions(r)
    },
    c = (e, i, o, s) => {
        if (i && typeof i == `object` || typeof i == `function`)
            for (let c of r(i)) !a.call(e, c) && c !== o && (s = n(i, c), t(e, c, {
                get: s && s.get && !s.configurable ? s.get : () => i[c],
                enumerable: !s || s.enumerable
            }));
        return e
    },
    l = (n, r, o) => (o = n == null ? {} : e(i(n)), c(r || !n || !n.__esModule || !a.call(n, `default`) ? t(o, `default`, {
        value: n,
        enumerable: !0
    }) : o, n));
(function() {
    let e = document.createElement(`link`).relList;
    if (e && e.supports && e.supports(`modulepreload`)) return;
    for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
    new MutationObserver(e => {
        for (let t of e)
            if (t.type === `childList`)
                for (let e of t.addedNodes) e.tagName === `LINK` && e.rel === `modulepreload` && n(e)
    }).observe(document, {
        childList: !0,
        subtree: !0
    });

    function t(e) {
        let t = {};
        return e.integrity && (t.integrity = e.integrity), e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy), t.credentials = e.crossOrigin === `use-credentials` ? `include` : e.crossOrigin === `anonymous` ? `omit` : `same-origin`, t
    }

    function n(e) {
        if (e.ep) return;
        e.ep = !0;
        let n = t(e);
        fetch(e.href, n)
    }
})();
var u = [],
    d = !0,
    f = console.error;

function p(e) {
    u.length > 5 || !d || u.push(e)
}

function m(e) {
    u.push({
        type: `runtime`,
        args: e
    })
}

function h(e) {
    e.preventDefault()
}

function g(e) {
    try {
        let t = e.find(e => e instanceof Error);
        if (t && t.stack) p({
            type: `console.error`,
            args: t
        });
        else if (e.length > 0) {
            let t = e.map(e => typeof e == `object` ? JSON.stringify(e) : String(e)).join(` `);
            p({
                type: `console.error`,
                args: Error(t)
            })
        }
    } catch (e) {
        console.warn(e)
    }
}
window.addEventListener(`error`, m), window.addEventListener(`unhandledrejection`, h), console.error = function(...e) {
    g(e), f.apply(this, e)
};

function _() {
    return window.removeEventListener(`error`, m), window.removeEventListener(`unhandledrejection`, h), console.error = f, d = !1, u
}
var v = 1e3,
    y = Symbol(`postMessageResponseTimeout`),
    b = 0,
    ee = `*`,
    x = class {
        client;
        baseTimeout;
        waitRes = new Map;
        removeListeners = new Set;
        clear;
        constructor(e, t) {
            this.client = e, this.baseTimeout = t ?.timeout || v;
            let n = this.emitResponse.bind(this);
            this.clear = () => {
                window.removeEventListener(`message`, n)
            }, window.addEventListener(`message`, n)
        }
        destroy() {
            this.clear(), this.removeListeners.forEach(e => e())
        }
        isTimeout(e) {
            return e === y
        }
        post(e, t, n) {
            b++;
            let {
                timeout: r,
                origin: i = ee
            } = n || {};
            return this.client.postMessage({
                data: t,
                id: b,
                type: e
            }, i), new Promise(e => {
                this.waitRes.set(b, t => {
                    e(t)
                }), setTimeout(() => {
                    this.waitRes.delete(b), e(y)
                }, r || this.baseTimeout)
            })
        }
        on(e, t, n) {
            let {
                once: r,
                origin: i = ee
            } = n || {}, a = async n => {
                let {
                    id: a,
                    type: s,
                    data: c
                } = n.data, l;
                s === e && (l = await t(c), console.log(e, r, l, c), (a && i === n.origin || i === ee) && n.source ?.postMessage({
                    fromType: e,
                    id: a,
                    data: l
                }, n.origin), r && o())
            };
            window.addEventListener(`message`, a);
            let o = () => {
                window.removeEventListener(`message`, a), this.removeListeners.delete(o)
            };
            return this.removeListeners.add(o), o
        }
        emitResponse(e) {
            let {
                id: t,
                data: n
            } = e.data, r = this.waitRes.get(t);
            r && r(n)
        }
    },
    S = new class {#e = new WeakMap;#t;#n;#r = !1;
        constructor() {
            this.#t = HTMLElement.prototype.addEventListener, this.#n = HTMLElement.prototype.removeEventListener
        }
        patch() {
            if (this.#r) return;
            let e = this;
            HTMLElement.prototype.addEventListener = function(t, n, r) {
                return e.#i(this, t, n), e.#t.call(this, t, n, r)
            }, HTMLElement.prototype.removeEventListener = function(t, n, r) {
                return e.#a(this, t, n), e.#n.call(this, t, n, r)
            }, this.#r = !0, console.log(`[EventListenerRegistry] ✅ addEventListener patched`)
        }
        unpatch() {
            this.#r && (HTMLElement.prototype.addEventListener = this.#t, HTMLElement.prototype.removeEventListener = this.#n, this.#r = !1, console.log(`[EventListenerRegistry] ⚠️ addEventListener unpatched`))
        }#i(e, t, n) {
            let r = this.#e.get(e);
            r || (r = new Map, this.#e.set(e, r));
            let i = r.get(t);
            i || (i = new Set, r.set(t, i)), i.add(n)
        }#a(e, t, n) {
            let r = this.#e.get(e);
            if (!r) return;
            let i = r.get(t);
            i && (i.delete(n), i.size === 0 && r.delete(t))
        }
        hasListeners(e, t) {
            let n = this.#e.get(e);
            return !n || n.size === 0 ? !1 : !t || t.some(e => {
                let t = n.get(e);
                return t && t.size > 0
            })
        }
        getEventTypes(e) {
            let t = this.#e.get(e);
            return t ? Array.from(t.keys()) : []
        }
        getListenerCount(e, t) {
            let n = this.#e.get(e);
            if (!n) return 0;
            let r = n.get(t);
            return r ? r.size : 0
        }
        getDebugInfo() {
            return {
                patched: this.#r,
                note: `WeakMap is used for automatic memory cleanup. Cannot enumerate elements.`
            }
        }
        getElementDebugInfo(e) {
            let t = this.#e.get(e);
            return t ? {
                element: e,
                tag: e.tagName,
                className: e.className,
                hasListeners: !0,
                eventTypes: Array.from(t.keys()),
                totalListeners: Array.from(t.values()).reduce((e, t) => e + t.size, 0)
            } : {
                element: e,
                hasListeners: !1,
                eventTypes: [],
                totalListeners: 0
            }
        }
    },
    C = [`click`, `dblclick`, `contextmenu`, `mousedown`, `mouseup`, `mousemove`, `mouseenter`, `mouseleave`, `mouseover`, `mouseout`, `touchstart`, `touchmove`, `touchend`, `touchcancel`, `pointerdown`, `pointerup`, `pointermove`, `pointerenter`, `pointerleave`, `pointerover`, `pointerout`, `pointercancel`];

function w(e) {
    return S.hasListeners(e, C)
}

function T(e) {
    return S.getEventTypes(e).filter(e => C.includes(e))
}

function te(e) {
    let t = T(e),
        n = {};
    return t.forEach(t => {
        n[t] = S.getListenerCount(e, t)
    }), {
        hasEvents: t.length > 0,
        eventTypes: t,
        listeners: n
    }
}

function ne(e) {
    return S.getElementDebugInfo(e)
}

function re(e = window) {
    S.patch(), e.__eventListenerRegistry__ = {
        hasListeners: w,
        getEventTypes: T,
        getDetail: te,
        getDebugInfo: () => S.getDebugInfo(),
        getElementDebugInfo: ne
    }, console.log(`[EnhancedEventDetector] ✅ Initialized and patched addEventListener`)
}
typeof window < `u` && re(window);
var ie = [`onClick`, `onDoubleClick`, `onContextMenu`, `onMouseDown`, `onMouseUp`, `onPointerDown`, `onPointerUp`, `onTouchStart`, `onTouchEnd`, `onDragStart`, `onDrop`, `onChange`, `onSubmit`, `onKeyDown`, `onKeyUp`];

function ae(e) {
    let t = Object.keys(e).find(e => e.startsWith(`__reactFiber$`) || e.startsWith(`__reactInternalInstance$`));
    return t ? e[t] : null
}

function oe(e) {
    return !e || typeof e != `object` ? !1 : ie.some(t => typeof e[t] == `function`)
}

function se(e) {
    return !e || typeof e != `object` ? [] : ie.filter(t => typeof e[t] == `function`)
}

function ce(e) {
    let t = ae(e);
    for (; t;) {
        if (t.memoizedProps && oe(t.memoizedProps)) return !0;
        t = t.return || null
    }
    return !1
}

function le(e) {
    let t = {
            hasEvents: !1,
            events: []
        },
        n = ae(e);
    for (; n;) {
        if (n.memoizedProps) {
            let e = se(n.memoizedProps);
            if (e.length > 0) {
                t.hasEvents = !0;
                let r = n.type ?.displayName || n.type ?.name || n.elementType ?.name || `Unknown`;
                t.events.push({
                    componentName: r,
                    eventNames: e,
                    props: n.memoizedProps
                })
            }
        }
        n = n.return || null
    }
    return t
}

function ue(e) {
    let t = ae(e);
    return !t || !t.memoizedProps ? !1 : oe(t.memoizedProps)
}

function de(e = window) {
    e.__reactEventDetector__ = {
        hasReactInteractionEvents: ce,
        getReactInteractionEventsDetail: le,
        hasReactInteractionEventsOnSelf: ue,
        REACT_EVENT_PROPS: ie
    }, console.log(`[ReactEventDetector] Injected to window.__reactEventDetector__`)
}
typeof window < `u` && de(window);

function fe(e) {
    return e ? ce(e) || w(e) : !1
}

function pe(e) {
    return e ? ue(e) || w(e) : !1
}

function me(e) {
    let t = le(e),
        n = te(e);
    return {
        hasEvents: t.hasEvents || n.hasEvents,
        react: t,
        native: n
    }
}

function he(e) {
    if (!e) return {
        error: `selector is required`
    };
    let t = document.querySelector(e);
    return t ? {
        selector: e,
        hasEvents: me(t).hasEvents
    } : {
        error: `Element not found`,
        selector: e
    }
}

function ge(e, t) {
    if (typeof e != `number` || typeof t != `number`) return {
        error: `x and y must be numbers`
    };
    let n = document.elementFromPoint(e, t);
    return n ? {
        x: e,
        y: t,
        hasEvents: me(n).hasEvents
    } : {
        error: `No element at point`,
        x: e,
        y: t
    }
}

function _e(e) {
    return e.map(e => ({
        element: e,
        hasEvents: fe(e)
    }))
}

function ve(e) {
    return e.map(e => ({
        selector: e,
        result: he(e)
    }))
}
var ye = `1.0.0`;

function be() {
    window.__interactionDetector__ = {
        hasInteractionEvents: fe,
        hasInteractionEventsOnSelf: pe,
        getDetail: me,
        checkBySelector: he,
        checkByPoint: ge,
        checkMultiple: _e,
        checkMultipleSelectors: ve,
        version: ye
    }, console.log(`[InteractionDetector] Global API initialized (v${ye})`)
}

function xe() {
    let e = new x(window.parent);
    e.on(`checkInteraction`, e => {
        let {
            selector: t,
            x: n,
            y: r
        } = e || {};
        return t ? he(t) : typeof n == `number` && typeof r == `number` ? ge(n, r) : {
            error: `Invalid params: need selector or (x, y)`
        }
    }), e.on(`checkMultipleSelectors`, e => {
        let {
            selectors: t
        } = e || {};
        return !t || !Array.isArray(t) ? {
            error: `selectors array is required`
        } : ve(t)
    }), console.log(`[InteractionDetector] PostMessage listener initialized`)
}

function E() {
    re(), de(), be(), xe(), console.log(`[Continue] Module fully initialized`)
}
var D = o((e => {
        var t = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/`.split(``);
        e.encode = function(e) {
            if (0 <= e && e < t.length) return t[e];
            throw TypeError(`Must be between 0 and 63: ` + e)
        }
    })),
    Se = o((e => {
        var t = D(),
            n = 5,
            r = 32,
            i = 31,
            a = r;

        function o(e) {
            return e < 0 ? (-e << 1) + 1 : e << 1
        }
        e.encode = function(e) {
            let r = ``,
                s, c = o(e);
            do s = c & i, c >>>= n, c > 0 && (s |= a), r += t.encode(s); while (c > 0);
            return r
        }
    })),
    Ce = o(((e, t) => {
        t.exports = {}
    })),
    we = o(((e, t) => {
        t.exports = typeof URL == `function` ? URL : Ce().URL
    })),
    Te = o((e => {
        var t = we();
        e.getArg = function(e, t, n) {
            if (t in e) return e[t];
            if (arguments.length === 3) return n;
            throw Error(`"` + t + `" is a required argument.`)
        };
        var n = (function() {
            return !(`__proto__` in Object.create(null))
        })();

        function r(e) {
            return e
        }

        function i(e) {
            return o(e) ? `$` + e : e
        }
        e.toSetString = n ? r : i;

        function a(e) {
            return o(e) ? e.slice(1) : e
        }
        e.fromSetString = n ? r : a;

        function o(e) {
            if (!e) return !1;
            let t = e.length;
            if (t < 9 || e.charCodeAt(t - 1) !== 95 || e.charCodeAt(t - 2) !== 95 || e.charCodeAt(t - 3) !== 111 || e.charCodeAt(t - 4) !== 116 || e.charCodeAt(t - 5) !== 111 || e.charCodeAt(t - 6) !== 114 || e.charCodeAt(t - 7) !== 112 || e.charCodeAt(t - 8) !== 95 || e.charCodeAt(t - 9) !== 95) return !1;
            for (let n = t - 10; n >= 0; n--)
                if (e.charCodeAt(n) !== 36) return !1;
            return !0
        }

        function s(e, t) {
            return e === t ? 0 : e === null ? 1 : t === null ? -1 : e > t ? 1 : -1
        }
        e.compareByGeneratedPositionsInflated = function(e, t) {
            let n = e.generatedLine - t.generatedLine;
            return n !== 0 || (n = e.generatedColumn - t.generatedColumn, n !== 0) || (n = s(e.source, t.source), n !== 0) || (n = e.originalLine - t.originalLine, n !== 0) || (n = e.originalColumn - t.originalColumn, n !== 0) ? n : s(e.name, t.name)
        }, e.parseSourceMapInput = function(e) {
            return JSON.parse(e.replace(/^\)]}'[^\n]*\n/, ``))
        };
        var c = `http://host`;

        function l(e) {
            return n => {
                let r = m(n),
                    i = f(n),
                    a = new t(n, i);
                e(a);
                let o = a.toString();
                return r === `absolute` ? o : r === `scheme-relative` ? o.slice(5) : r === `path-absolute` ? o.slice(c.length) : h(i, o)
            }
        }

        function u(e, n) {
            return new t(e, n).toString()
        }

        function d(e, t) {
            let n = 0;
            do {
                let r = e + n++;
                if (t.indexOf(r) === -1) return r
            } while (1)
        }

        function f(e) {
            let t = e.split(`..`).length - 1,
                n = d(`p`, e),
                r = `${c}/`;
            for (let e = 0; e < t; e++) r += `${n}/`;
            return r
        }
        var p = /^[A-Za-z0-9\+\-\.]+:/;

        function m(e) {
            return e[0] === `/` ? e[1] === `/` ? `scheme-relative` : `path-absolute` : p.test(e) ? `absolute` : `path-relative`
        }

        function h(e, n) {
            typeof e == `string` && (e = new t(e)), typeof n == `string` && (n = new t(n));
            let r = n.pathname.split(`/`),
                i = e.pathname.split(`/`);
            for (i.length > 0 && !i[i.length - 1] && i.pop(); r.length > 0 && i.length > 0 && r[0] === i[0];) r.shift(), i.shift();
            return i.map(() => `..`).concat(r).join(`/`) + n.search + n.hash
        }
        var g = l(e => {
                e.pathname = e.pathname.replace(/\/?$/, `/`)
            }),
            _ = l(e => {
                e.href = new t(`.`, e.toString()).toString()
            }),
            v = l(e => {});
        e.normalize = v;

        function y(e, t) {
            let n = m(t),
                r = m(e);
            if (e = g(e), n === `absolute`) return u(t, void 0);
            if (r === `absolute`) return u(t, e);
            if (n === `scheme-relative`) return v(t);
            if (r === `scheme-relative`) return u(t, u(e, c)).slice(5);
            if (n === `path-absolute`) return v(t);
            if (r === `path-absolute`) return u(t, u(e, c)).slice(c.length);
            let i = f(t + e);
            return h(i, u(t, u(e, i)))
        }
        e.join = y, e.relative = function(e, t) {
            let n = b(e, t);
            return typeof n == `string` ? n : v(t)
        };

        function b(e, n) {
            if (m(e) !== m(n)) return null;
            let r = f(e + n),
                i = new t(e, r),
                a = new t(n, r);
            try {
                new t(``, a.toString())
            } catch {
                return null
            }
            return a.protocol !== i.protocol || a.user !== i.user || a.password !== i.password || a.hostname !== i.hostname || a.port !== i.port ? null : h(i, a)
        }
        e.computeSourceURL = function(e, t, n) {
            e && m(t) === `path-absolute` && (t = t.replace(/^\//, ``));
            let r = v(t || ``);
            return e && (r = y(e, r)), n && (r = y(_(n), r)), r
        }
    })),
    Ee = o((e => {
        e.ArraySet = class e {
            constructor() {
                this._array = [], this._set = new Map
            }
            static fromArray(t, n) {
                let r = new e;
                for (let e = 0, i = t.length; e < i; e++) r.add(t[e], n);
                return r
            }
            size() {
                return this._set.size
            }
            add(e, t) {
                let n = this.has(e),
                    r = this._array.length;
                (!n || t) && this._array.push(e), n || this._set.set(e, r)
            }
            has(e) {
                return this._set.has(e)
            }
            indexOf(e) {
                let t = this._set.get(e);
                if (t >= 0) return t;
                throw Error(`"` + e + `" is not in the set.`)
            }
            at(e) {
                if (e >= 0 && e < this._array.length) return this._array[e];
                throw Error(`No element indexed by ` + e)
            }
            toArray() {
                return this._array.slice()
            }
        }
    })),
    O = o((e => {
        var t = Te();

        function n(e, n) {
            let r = e.generatedLine,
                i = n.generatedLine,
                a = e.generatedColumn,
                o = n.generatedColumn;
            return i > r || i == r && o >= a || t.compareByGeneratedPositionsInflated(e, n) <= 0
        }
        e.MappingList = class {
            constructor() {
                this._array = [], this._sorted = !0, this._last = {
                    generatedLine: -1,
                    generatedColumn: 0
                }
            }
            unsortedForEach(e, t) {
                this._array.forEach(e, t)
            }
            add(e) {
                n(this._last, e) ? (this._last = e, this._array.push(e)) : (this._sorted = !1, this._array.push(e))
            }
            toArray() {
                return this._sorted ||= (this._array.sort(t.compareByGeneratedPositionsInflated), !0), this._array
            }
        }
    })),
    De = o((e => {
        var t = Se(),
            n = Te(),
            r = Ee().ArraySet,
            i = O().MappingList,
            a = class e {
                constructor(e) {
                    e ||= {}, this._file = n.getArg(e, `file`, null), this._sourceRoot = n.getArg(e, `sourceRoot`, null), this._skipValidation = n.getArg(e, `skipValidation`, !1), this._sources = new r, this._names = new r, this._mappings = new i, this._sourcesContents = null
                }
                static fromSourceMap(t) {
                    let r = t.sourceRoot,
                        i = new e({
                            file: t.file,
                            sourceRoot: r
                        });
                    return t.eachMapping(function(e) {
                        let t = {
                            generated: {
                                line: e.generatedLine,
                                column: e.generatedColumn
                            }
                        };
                        e.source != null && (t.source = e.source, r != null && (t.source = n.relative(r, t.source)), t.original = {
                            line: e.originalLine,
                            column: e.originalColumn
                        }, e.name != null && (t.name = e.name)), i.addMapping(t)
                    }), t.sources.forEach(function(e) {
                        let a = e;
                        r != null && (a = n.relative(r, e)), i._sources.has(a) || i._sources.add(a);
                        let o = t.sourceContentFor(e);
                        o != null && i.setSourceContent(e, o)
                    }), i
                }
                addMapping(e) {
                    let t = n.getArg(e, `generated`),
                        r = n.getArg(e, `original`, null),
                        i = n.getArg(e, `source`, null),
                        a = n.getArg(e, `name`, null);
                    this._skipValidation || this._validateMapping(t, r, i, a), i != null && (i = String(i), this._sources.has(i) || this._sources.add(i)), a != null && (a = String(a), this._names.has(a) || this._names.add(a)), this._mappings.add({
                        generatedLine: t.line,
                        generatedColumn: t.column,
                        originalLine: r && r.line,
                        originalColumn: r && r.column,
                        source: i,
                        name: a
                    })
                }
                setSourceContent(e, t) {
                    let r = e;
                    this._sourceRoot != null && (r = n.relative(this._sourceRoot, r)), t == null ? this._sourcesContents && (delete this._sourcesContents[n.toSetString(r)], Object.keys(this._sourcesContents).length === 0 && (this._sourcesContents = null)) : (this._sourcesContents ||= Object.create(null), this._sourcesContents[n.toSetString(r)] = t)
                }
                applySourceMap(e, t, i) {
                    let a = t;
                    if (t == null) {
                        if (e.file == null) throw Error(`SourceMapGenerator.prototype.applySourceMap requires either an explicit source file, or the source map's "file" property. Both were omitted.`);
                        a = e.file
                    }
                    let o = this._sourceRoot;
                    o != null && (a = n.relative(o, a));
                    let s = this._mappings.toArray().length > 0 ? new r : this._sources,
                        c = new r;
                    this._mappings.unsortedForEach(function(t) {
                        if (t.source === a && t.originalLine != null) {
                            let r = e.originalPositionFor({
                                line: t.originalLine,
                                column: t.originalColumn
                            });
                            r.source != null && (t.source = r.source, i != null && (t.source = n.join(i, t.source)), o != null && (t.source = n.relative(o, t.source)), t.originalLine = r.line, t.originalColumn = r.column, r.name != null && (t.name = r.name))
                        }
                        let r = t.source;
                        r != null && !s.has(r) && s.add(r);
                        let l = t.name;
                        l != null && !c.has(l) && c.add(l)
                    }, this), this._sources = s, this._names = c, e.sources.forEach(function(t) {
                        let r = e.sourceContentFor(t);
                        r != null && (i != null && (t = n.join(i, t)), o != null && (t = n.relative(o, t)), this.setSourceContent(t, r))
                    }, this)
                }
                _validateMapping(e, t, n, r) {
                    if (t && typeof t.line != `number` && typeof t.column != `number`) throw Error(`original.line and original.column are not numbers -- you probably meant to omit the original mapping entirely and only map the generated position. If so, pass null for the original mapping instead of an object with empty or null values.`);
                    if (!(e && `line` in e && `column` in e && e.line > 0 && e.column >= 0 && !t && !n && !r) && !(e && `line` in e && `column` in e && t && `line` in t && `column` in t && e.line > 0 && e.column >= 0 && t.line > 0 && t.column >= 0 && n)) throw Error(`Invalid mapping: ` + JSON.stringify({
                        generated: e,
                        source: n,
                        original: t,
                        name: r
                    }))
                }
                _serializeMappings() {
                    let e = 0,
                        r = 1,
                        i = 0,
                        a = 0,
                        o = 0,
                        s = 0,
                        c = ``,
                        l, u, d, f, p = this._mappings.toArray();
                    for (let m = 0, h = p.length; m < h; m++) {
                        if (u = p[m], l = ``, u.generatedLine !== r)
                            for (e = 0; u.generatedLine !== r;) l += `;`, r++;
                        else if (m > 0) {
                            if (!n.compareByGeneratedPositionsInflated(u, p[m - 1])) continue;
                            l += `,`
                        }
                        l += t.encode(u.generatedColumn - e), e = u.generatedColumn, u.source != null && (f = this._sources.indexOf(u.source), l += t.encode(f - s), s = f, l += t.encode(u.originalLine - 1 - a), a = u.originalLine - 1, l += t.encode(u.originalColumn - i), i = u.originalColumn, u.name != null && (d = this._names.indexOf(u.name), l += t.encode(d - o), o = d)), c += l
                    }
                    return c
                }
                _generateSourcesContent(e, t) {
                    return e.map(function(e) {
                        if (!this._sourcesContents) return null;
                        t != null && (e = n.relative(t, e));
                        let r = n.toSetString(e);
                        return Object.prototype.hasOwnProperty.call(this._sourcesContents, r) ? this._sourcesContents[r] : null
                    }, this)
                }
                toJSON() {
                    let e = {
                        version: this._version,
                        sources: this._sources.toArray(),
                        names: this._names.toArray(),
                        mappings: this._serializeMappings()
                    };
                    return this._file != null && (e.file = this._file), this._sourceRoot != null && (e.sourceRoot = this._sourceRoot), this._sourcesContents && (e.sourcesContent = this._generateSourcesContent(e.sources, e.sourceRoot)), e
                }
                toString() {
                    return JSON.stringify(this.toJSON())
                }
            };
        a.prototype._version = 3, e.SourceMapGenerator = a
    })),
    Oe = o((e => {
        e.GREATEST_LOWER_BOUND = 1, e.LEAST_UPPER_BOUND = 2;

        function t(n, r, i, a, o, s) {
            let c = Math.floor((r - n) / 2) + n,
                l = o(i, a[c], !0);
            return l === 0 ? c : l > 0 ? r - c > 1 ? t(c, r, i, a, o, s) : s === e.LEAST_UPPER_BOUND ? r < a.length ? r : -1 : c : c - n > 1 ? t(n, c, i, a, o, s) : s == e.LEAST_UPPER_BOUND ? c : n < 0 ? -1 : n
        }
        e.search = function(n, r, i, a) {
            if (r.length === 0) return -1;
            let o = t(-1, r.length, n, r, i, a || e.GREATEST_LOWER_BOUND);
            if (o < 0) return -1;
            for (; o - 1 >= 0 && i(r[o], r[o - 1], !0) === 0;) --o;
            return o
        }
    })),
    ke = o(((e, t) => {
        var n = null;
        t.exports = function() {
            if (typeof n == `string`) return fetch(n).then(e => e.arrayBuffer());
            if (n instanceof ArrayBuffer) return Promise.resolve(n);
            throw Error(`You must provide the string URL or ArrayBuffer contents of lib/mappings.wasm by calling SourceMapConsumer.initialize({ 'lib/mappings.wasm': ... }) before using SourceMapConsumer`)
        }, t.exports.initialize = e => {
            n = e
        }
    })),
    Ae = o(((e, t) => {
        var n = ke();

        function r() {
            this.generatedLine = 0, this.generatedColumn = 0, this.lastGeneratedColumn = null, this.source = null, this.originalLine = null, this.originalColumn = null, this.name = null
        }
        var i = null;
        t.exports = function() {
            if (i) return i;
            let e = [];
            return i = n().then(t => WebAssembly.instantiate(t, {
                env: {
                    mapping_callback(t, n, i, a, o, s, c, l, u, d) {
                        let f = new r;
                        f.generatedLine = t + 1, f.generatedColumn = n, i && (f.lastGeneratedColumn = a - 1), o && (f.source = s, f.originalLine = c + 1, f.originalColumn = l, u && (f.name = d)), e[e.length - 1](f)
                    },
                    start_all_generated_locations_for() {
                        console.time(`all_generated_locations_for`)
                    },
                    end_all_generated_locations_for() {
                        console.timeEnd(`all_generated_locations_for`)
                    },
                    start_compute_column_spans() {
                        console.time(`compute_column_spans`)
                    },
                    end_compute_column_spans() {
                        console.timeEnd(`compute_column_spans`)
                    },
                    start_generated_location_for() {
                        console.time(`generated_location_for`)
                    },
                    end_generated_location_for() {
                        console.timeEnd(`generated_location_for`)
                    },
                    start_original_location_for() {
                        console.time(`original_location_for`)
                    },
                    end_original_location_for() {
                        console.timeEnd(`original_location_for`)
                    },
                    start_parse_mappings() {
                        console.time(`parse_mappings`)
                    },
                    end_parse_mappings() {
                        console.timeEnd(`parse_mappings`)
                    },
                    start_sort_by_generated_location() {
                        console.time(`sort_by_generated_location`)
                    },
                    end_sort_by_generated_location() {
                        console.timeEnd(`sort_by_generated_location`)
                    },
                    start_sort_by_original_location() {
                        console.time(`sort_by_original_location`)
                    },
                    end_sort_by_original_location() {
                        console.timeEnd(`sort_by_original_location`)
                    }
                }
            })).then(t => ({
                exports: t.instance.exports,
                withMappingCallback: (t, n) => {
                    e.push(t);
                    try {
                        n()
                    } finally {
                        e.pop()
                    }
                }
            })).then(null, e => {
                throw i = null, e
            }), i
        }
    })),
    je = o((e => {
        var t = Te(),
            n = Oe(),
            r = Ee().ArraySet;
        Se();
        var i = ke(),
            a = Ae(),
            o = Symbol(`smcInternal`),
            s = class e {
                constructor(e, t) {
                    return e == o ? Promise.resolve(this) : u(e, t)
                }
                static initialize(e) {
                    i.initialize(e[`lib/mappings.wasm`])
                }
                static fromSourceMap(e, t) {
                    return d(e, t)
                }
                static async with(t, n, r) {
                    let i = await new e(t, n);
                    try {
                        return await r(i)
                    } finally {
                        i.destroy()
                    }
                }
                eachMapping(e, t, n) {
                    throw Error(`Subclasses must implement eachMapping`)
                }
                allGeneratedPositionsFor(e) {
                    throw Error(`Subclasses must implement allGeneratedPositionsFor`)
                }
                destroy() {
                    throw Error(`Subclasses must implement destroy`)
                }
            };
        s.prototype._version = 3, s.GENERATED_ORDER = 1, s.ORIGINAL_ORDER = 2, s.GREATEST_LOWER_BOUND = 1, s.LEAST_UPPER_BOUND = 2, e.SourceMapConsumer = s;
        var c = class e extends s {
            constructor(e, n) {
                return super(o).then(i => {
                    let o = e;
                    typeof e == `string` && (o = t.parseSourceMapInput(e));
                    let s = t.getArg(o, `version`),
                        c = t.getArg(o, `sources`).map(String),
                        l = t.getArg(o, `names`, []),
                        u = t.getArg(o, `sourceRoot`, null),
                        d = t.getArg(o, `sourcesContent`, null),
                        f = t.getArg(o, `mappings`),
                        p = t.getArg(o, `file`, null),
                        m = t.getArg(o, `x_google_ignoreList`, null);
                    if (s != i._version) throw Error(`Unsupported version: ` + s);
                    return i._sourceLookupCache = new Map, i._names = r.fromArray(l.map(String), !0), i._sources = r.fromArray(c, !0), i._absoluteSources = r.fromArray(i._sources.toArray().map(function(e) {
                        return t.computeSourceURL(u, e, n)
                    }), !0), i.sourceRoot = u, i.sourcesContent = d, i._mappings = f, i._sourceMapURL = n, i.file = p, i.x_google_ignoreList = m, i._computedColumnSpans = !1, i._mappingsPtr = 0, i._wasm = null, a().then(e => (i._wasm = e, i))
                })
            }
            _findSourceIndex(e) {
                let n = this._sourceLookupCache.get(e);
                if (typeof n == `number`) return n;
                let r = t.computeSourceURL(null, e, this._sourceMapURL);
                if (this._absoluteSources.has(r)) {
                    let t = this._absoluteSources.indexOf(r);
                    return this._sourceLookupCache.set(e, t), t
                }
                let i = t.computeSourceURL(this.sourceRoot, e, this._sourceMapURL);
                if (this._absoluteSources.has(i)) {
                    let t = this._absoluteSources.indexOf(i);
                    return this._sourceLookupCache.set(e, t), t
                }
                return -1
            }
            static fromSourceMap(t, n) {
                return new e(t.toString())
            }
            get sources() {
                return this._absoluteSources.toArray()
            }
            _getMappingsPtr() {
                return this._mappingsPtr === 0 && this._parseMappings(), this._mappingsPtr
            }
            _parseMappings() {
                let e = this._mappings,
                    t = e.length,
                    n = this._wasm.exports.allocate_mappings(t) >>> 0,
                    r = new Uint8Array(this._wasm.exports.memory.buffer, n, t);
                for (let n = 0; n < t; n++) r[n] = e.charCodeAt(n);
                let i = this._wasm.exports.parse_mappings(n);
                if (!i) {
                    let e = this._wasm.exports.get_last_error(),
                        t = `Error parsing mappings (code ${e}): `;
                    switch (e) {
                        case 1:
                            t += `the mappings contained a negative line, column, source index, or name index`;
                            break;
                        case 2:
                            t += `the mappings contained a number larger than 2**32`;
                            break;
                        case 3:
                            t += `reached EOF while in the middle of parsing a VLQ`;
                            break;
                        case 4:
                            t += `invalid base 64 character while parsing a VLQ`;
                            break;
                        default:
                            t += `unknown error code`
                    }
                    throw Error(t)
                }
                this._mappingsPtr = i
            }
            eachMapping(e, t, n) {
                let r = t || null,
                    i = n || s.GENERATED_ORDER;
                this._wasm.withMappingCallback(t => {
                    t.source !== null && (t.source = this._absoluteSources.at(t.source), t.name !== null && (t.name = this._names.at(t.name))), this._computedColumnSpans && t.lastGeneratedColumn === null && (t.lastGeneratedColumn = 1 / 0), e.call(r, t)
                }, () => {
                    switch (i) {
                        case s.GENERATED_ORDER:
                            this._wasm.exports.by_generated_location(this._getMappingsPtr());
                            break;
                        case s.ORIGINAL_ORDER:
                            this._wasm.exports.by_original_location(this._getMappingsPtr());
                            break;
                        default:
                            throw Error(`Unknown order of iteration.`)
                    }
                })
            }
            allGeneratedPositionsFor(e) {
                let n = t.getArg(e, `source`),
                    r = t.getArg(e, `line`),
                    i = e.column || 0;
                if (n = this._findSourceIndex(n), n < 0) return [];
                if (r < 1) throw Error(`Line numbers must be >= 1`);
                if (i < 0) throw Error(`Column numbers must be >= 0`);
                let a = [];
                return this._wasm.withMappingCallback(e => {
                    let t = e.lastGeneratedColumn;
                    this._computedColumnSpans && t === null && (t = 1 / 0), a.push({
                        line: e.generatedLine,
                        column: e.generatedColumn,
                        lastColumn: t
                    })
                }, () => {
                    this._wasm.exports.all_generated_locations_for(this._getMappingsPtr(), n, r - 1, `column` in e, i)
                }), a
            }
            destroy() {
                this._mappingsPtr !== 0 && (this._wasm.exports.free_mappings(this._mappingsPtr), this._mappingsPtr = 0)
            }
            computeColumnSpans() {
                this._computedColumnSpans ||= (this._wasm.exports.compute_column_spans(this._getMappingsPtr()), !0)
            }
            originalPositionFor(e) {
                let n = {
                    generatedLine: t.getArg(e, `line`),
                    generatedColumn: t.getArg(e, `column`)
                };
                if (n.generatedLine < 1) throw Error(`Line numbers must be >= 1`);
                if (n.generatedColumn < 0) throw Error(`Column numbers must be >= 0`);
                let r = t.getArg(e, `bias`, s.GREATEST_LOWER_BOUND);
                r ??= s.GREATEST_LOWER_BOUND;
                let i;
                if (this._wasm.withMappingCallback(e => i = e, () => {
                        this._wasm.exports.original_location_for(this._getMappingsPtr(), n.generatedLine - 1, n.generatedColumn, r)
                    }), i && i.generatedLine === n.generatedLine) {
                    let e = t.getArg(i, `source`, null);
                    e !== null && (e = this._absoluteSources.at(e));
                    let n = t.getArg(i, `name`, null);
                    return n !== null && (n = this._names.at(n)), {
                        source: e,
                        line: t.getArg(i, `originalLine`, null),
                        column: t.getArg(i, `originalColumn`, null),
                        name: n
                    }
                }
                return {
                    source: null,
                    line: null,
                    column: null,
                    name: null
                }
            }
            hasContentsOfAllSources() {
                return this.sourcesContent ? this.sourcesContent.length >= this._sources.size() && !this.sourcesContent.some(function(e) {
                    return e == null
                }) : !1
            }
            sourceContentFor(e, t) {
                if (!this.sourcesContent) return null;
                let n = this._findSourceIndex(e);
                if (n >= 0) return this.sourcesContent[n];
                if (t) return null;
                throw Error(`"` + e + `" is not in the SourceMap.`)
            }
            generatedPositionFor(e) {
                let n = t.getArg(e, `source`);
                if (n = this._findSourceIndex(n), n < 0) return {
                    line: null,
                    column: null,
                    lastColumn: null
                };
                let r = {
                    source: n,
                    originalLine: t.getArg(e, `line`),
                    originalColumn: t.getArg(e, `column`)
                };
                if (r.originalLine < 1) throw Error(`Line numbers must be >= 1`);
                if (r.originalColumn < 0) throw Error(`Column numbers must be >= 0`);
                let i = t.getArg(e, `bias`, s.GREATEST_LOWER_BOUND);
                i ??= s.GREATEST_LOWER_BOUND;
                let a;
                if (this._wasm.withMappingCallback(e => a = e, () => {
                        this._wasm.exports.generated_location_for(this._getMappingsPtr(), r.source, r.originalLine - 1, r.originalColumn, i)
                    }), a && a.source === r.source) {
                    let e = a.lastGeneratedColumn;
                    return this._computedColumnSpans && e === null && (e = 1 / 0), {
                        line: t.getArg(a, `generatedLine`, null),
                        column: t.getArg(a, `generatedColumn`, null),
                        lastColumn: e
                    }
                }
                return {
                    line: null,
                    column: null,
                    lastColumn: null
                }
            }
        };
        c.prototype.consumer = s, e.BasicSourceMapConsumer = c;
        var l = class extends s {
            constructor(e, n) {
                return super(o).then(r => {
                    let i = e;
                    typeof e == `string` && (i = t.parseSourceMapInput(e));
                    let a = t.getArg(i, `version`),
                        o = t.getArg(i, `sections`);
                    if (a != r._version) throw Error(`Unsupported version: ` + a);
                    let c = {
                        line: -1,
                        column: 0
                    };
                    return Promise.all(o.map(e => {
                        if (e.url) throw Error(`Support for url field in sections not implemented.`);
                        let r = t.getArg(e, `offset`),
                            i = t.getArg(r, `line`),
                            a = t.getArg(r, `column`);
                        if (i < c.line || i === c.line && a < c.column) throw Error(`Section offsets must be ordered and non-overlapping.`);
                        return c = r, new s(t.getArg(e, `map`), n).then(e => ({
                            generatedOffset: {
                                generatedLine: i + 1,
                                generatedColumn: a + 1
                            },
                            consumer: e
                        }))
                    })).then(e => (r._sections = e, r))
                })
            }
            get sources() {
                let e = [];
                for (let t = 0; t < this._sections.length; t++)
                    for (let n = 0; n < this._sections[t].consumer.sources.length; n++) e.push(this._sections[t].consumer.sources[n]);
                return e
            }
            originalPositionFor(e) {
                let r = {
                        generatedLine: t.getArg(e, `line`),
                        generatedColumn: t.getArg(e, `column`)
                    },
                    i = n.search(r, this._sections, function(e, t) {
                        return e.generatedLine - t.generatedOffset.generatedLine || e.generatedColumn - (t.generatedOffset.generatedColumn - 1)
                    }),
                    a = this._sections[i];
                return a ? a.consumer.originalPositionFor({
                    line: r.generatedLine - (a.generatedOffset.generatedLine - 1),
                    column: r.generatedColumn - (a.generatedOffset.generatedLine === r.generatedLine ? a.generatedOffset.generatedColumn - 1 : 0),
                    bias: e.bias
                }) : {
                    source: null,
                    line: null,
                    column: null,
                    name: null
                }
            }
            hasContentsOfAllSources() {
                return this._sections.every(function(e) {
                    return e.consumer.hasContentsOfAllSources()
                })
            }
            sourceContentFor(e, t) {
                for (let t = 0; t < this._sections.length; t++) {
                    let n = this._sections[t].consumer.sourceContentFor(e, !0);
                    if (n) return n
                }
                if (t) return null;
                throw Error(`"` + e + `" is not in the SourceMap.`)
            }
            _findSectionIndex(e) {
                for (let t = 0; t < this._sections.length; t++) {
                    let {
                        consumer: n
                    } = this._sections[t];
                    if (n._findSourceIndex(e) !== -1) return t
                }
                return -1
            }
            generatedPositionFor(e) {
                let n = this._findSectionIndex(t.getArg(e, `source`)),
                    r = n >= 0 ? this._sections[n] : null,
                    i = n >= 0 && n + 1 < this._sections.length ? this._sections[n + 1] : null,
                    a = r && r.consumer.generatedPositionFor(e);
                if (a && a.line !== null) {
                    let e = r.generatedOffset.generatedLine - 1,
                        t = r.generatedOffset.generatedColumn - 1;
                    return a.line === 1 && (a.column += t, typeof a.lastColumn == `number` && (a.lastColumn += t)), a.lastColumn === 1 / 0 && i && a.line === i.generatedOffset.generatedLine && (a.lastColumn = i.generatedOffset.generatedColumn - 2), a.line += e, a
                }
                return {
                    line: null,
                    column: null,
                    lastColumn: null
                }
            }
            allGeneratedPositionsFor(e) {
                let n = this._findSectionIndex(t.getArg(e, `source`)),
                    r = n >= 0 ? this._sections[n] : null,
                    i = n >= 0 && n + 1 < this._sections.length ? this._sections[n + 1] : null;
                return r ? r.consumer.allGeneratedPositionsFor(e).map(e => {
                    let t = r.generatedOffset.generatedLine - 1,
                        n = r.generatedOffset.generatedColumn - 1;
                    return e.line === 1 && (e.column += n, typeof e.lastColumn == `number` && (e.lastColumn += n)), e.lastColumn === 1 / 0 && i && e.line === i.generatedOffset.generatedLine && (e.lastColumn = i.generatedOffset.generatedColumn - 2), e.line += t, e
                }) : []
            }
            eachMapping(e, t, n) {
                this._sections.forEach((r, i) => {
                    let a = i + 1 < this._sections.length ? this._sections[i + 1] : null,
                        {
                            generatedOffset: o
                        } = r,
                        s = o.generatedLine - 1,
                        c = o.generatedColumn - 1;
                    r.consumer.eachMapping(function(t) {
                        t.generatedLine === 1 && (t.generatedColumn += c, typeof t.lastGeneratedColumn == `number` && (t.lastGeneratedColumn += c)), t.lastGeneratedColumn === 1 / 0 && a && t.generatedLine === a.generatedOffset.generatedLine && (t.lastGeneratedColumn = a.generatedOffset.generatedColumn - 2), t.generatedLine += s, e.call(this, t)
                    }, t, n)
                })
            }
            computeColumnSpans() {
                for (let e = 0; e < this._sections.length; e++) this._sections[e].consumer.computeColumnSpans()
            }
            destroy() {
                for (let e = 0; e < this._sections.length; e++) this._sections[e].consumer.destroy()
            }
        };
        e.IndexedSourceMapConsumer = l;

        function u(e, n) {
            let r = e;
            typeof e == `string` && (r = t.parseSourceMapInput(e));
            let i = r.sections == null ? new c(r, n) : new l(r, n);
            return Promise.resolve(i)
        }

        function d(e, t) {
            return c.fromSourceMap(e, t)
        }
    })),
    Me = o((e => {
        var t = De().SourceMapGenerator,
            n = Te(),
            r = /(\r?\n)/,
            i = 10,
            a = `$$$isSourceNode$$$`;
        e.SourceNode = class e {
            constructor(e, t, n, r, i) {
                this.children = [], this.sourceContents = {}, this.line = e ?? null, this.column = t ?? null, this.source = n ?? null, this.name = i ?? null, this[a] = !0, r != null && this.add(r)
            }
            static fromStringWithSourceMap(t, i, a) {
                let o = new e,
                    s = t.split(r),
                    c = 0,
                    l = function() {
                        return e() + (e() || ``);

                        function e() {
                            return c < s.length ? s[c++] : void 0
                        }
                    },
                    u = 1,
                    d = 0,
                    f = null,
                    p;
                return i.eachMapping(function(e) {
                    if (f !== null) {
                        if (u < e.generatedLine) m(f, l()), u++, d = 0;
                        else {
                            p = s[c] || ``;
                            let t = p.substr(0, e.generatedColumn - d);
                            s[c] = p.substr(e.generatedColumn - d), d = e.generatedColumn, m(f, t), f = e;
                            return
                        }
                    }
                    for (; u < e.generatedLine;) o.add(l()), u++;
                    d < e.generatedColumn && (p = s[c] || ``, o.add(p.substr(0, e.generatedColumn)), s[c] = p.substr(e.generatedColumn), d = e.generatedColumn), f = e
                }, this), c < s.length && (f && m(f, l()), o.add(s.splice(c).join(``))), i.sources.forEach(function(e) {
                    let t = i.sourceContentFor(e);
                    t != null && (a != null && (e = n.join(a, e)), o.setSourceContent(e, t))
                }), o;

                function m(t, r) {
                    if (t === null || t.source === void 0) o.add(r);
                    else {
                        let i = a ? n.join(a, t.source) : t.source;
                        o.add(new e(t.originalLine, t.originalColumn, i, r, t.name))
                    }
                }
            }
            add(e) {
                if (Array.isArray(e)) e.forEach(function(e) {
                    this.add(e)
                }, this);
                else if (e[a] || typeof e == `string`) e && this.children.push(e);
                else throw TypeError(`Expected a SourceNode, string, or an array of SourceNodes and strings. Got ` + e);
                return this
            }
            prepend(e) {
                if (Array.isArray(e))
                    for (let t = e.length - 1; t >= 0; t--) this.prepend(e[t]);
                else if (e[a] || typeof e == `string`) this.children.unshift(e);
                else throw TypeError(`Expected a SourceNode, string, or an array of SourceNodes and strings. Got ` + e);
                return this
            }
            walk(e) {
                let t;
                for (let n = 0, r = this.children.length; n < r; n++) t = this.children[n], t[a] ? t.walk(e) : t !== `` && e(t, {
                    source: this.source,
                    line: this.line,
                    column: this.column,
                    name: this.name
                })
            }
            join(e) {
                let t, n, r = this.children.length;
                if (r > 0) {
                    for (t = [], n = 0; n < r - 1; n++) t.push(this.children[n]), t.push(e);
                    t.push(this.children[n]), this.children = t
                }
                return this
            }
            replaceRight(e, t) {
                let n = this.children[this.children.length - 1];
                return n[a] ? n.replaceRight(e, t) : typeof n == `string` ? this.children[this.children.length - 1] = n.replace(e, t) : this.children.push(``.replace(e, t)), this
            }
            setSourceContent(e, t) {
                this.sourceContents[n.toSetString(e)] = t
            }
            walkSourceContents(e) {
                for (let t = 0, n = this.children.length; t < n; t++) this.children[t][a] && this.children[t].walkSourceContents(e);
                let t = Object.keys(this.sourceContents);
                for (let r = 0, i = t.length; r < i; r++) e(n.fromSetString(t[r]), this.sourceContents[t[r]])
            }
            toString() {
                let e = ``;
                return this.walk(function(t) {
                    e += t
                }), e
            }
            toStringWithSourceMap(e) {
                let n = {
                        code: ``,
                        line: 1,
                        column: 0
                    },
                    r = new t(e),
                    a = !1,
                    o = null,
                    s = null,
                    c = null,
                    l = null;
                return this.walk(function(e, t) {
                    n.code += e, t.source !== null && t.line !== null && t.column !== null ? ((o !== t.source || s !== t.line || c !== t.column || l !== t.name) && r.addMapping({
                        source: t.source,
                        original: {
                            line: t.line,
                            column: t.column
                        },
                        generated: {
                            line: n.line,
                            column: n.column
                        },
                        name: t.name
                    }), o = t.source, s = t.line, c = t.column, l = t.name, a = !0) : a &&= (r.addMapping({
                        generated: {
                            line: n.line,
                            column: n.column
                        }
                    }), o = null, !1);
                    for (let s = 0, c = e.length; s < c; s++) e.charCodeAt(s) === i ? (n.line++, n.column = 0, s + 1 === c ? (o = null, a = !1) : a && r.addMapping({
                        source: t.source,
                        original: {
                            line: t.line,
                            column: t.column
                        },
                        generated: {
                            line: n.line,
                            column: n.column
                        },
                        name: t.name
                    })) : n.column++
                }), this.walkSourceContents(function(e, t) {
                    r.setSourceContent(e, t)
                }), {
                    code: n.code,
                    map: r
                }
            }
        }
    })),
    Ne = o((e => {
        e.SourceMapGenerator = De().SourceMapGenerator, e.SourceMapConsumer = je().SourceMapConsumer, e.SourceNode = Me().SourceNode
    }))();

function Pe(e, t, n) {
    let r = e[t];
    if (!r) return {
        lineIndex: t,
        column: n
    };
    let i = r.trim(),
        a = /^<\/[A-Za-z][A-Za-z0-9\-_.]*\s*>$/.test(i),
        o = /<\/[A-Za-z][A-Za-z0-9\-_.]*\s*>$/.test(i),
        s = !1;
    if (n != null) {
        let e = r.substring(0, n);
        s = /<\/[A-Za-z][A-Za-z0-9\-_.]*\s*>$/.test(e)
    }
    if (a || o || s) {
        if (n != null) {
            let e = r.substring(n),
                i = e.match(/<([A-Za-z][A-Za-z0-9\-_.]*)/);
            if (i && e[i.index + 1] !== `/`) return {
                lineIndex: t,
                column: n + i.index + 1
            }
        }
        for (let n = t + 1; n < e.length && n < t + 50; n++) {
            let t = e[n],
                r = t.match(/<([A-Za-z][A-Za-z0-9\-_.]*)/);
            if (r && t[r.index + 1] !== `/`) return {
                lineIndex: n,
                column: r.index + 1
            }
        }
    }
    return {
        lineIndex: t,
        column: n
    }
}

function Fe(e, t, n) {
    let r = 0;
    for (let i = t; i < e.length; i++) {
        let a = e[i],
            o = i === t ? n : 0;
        for (let e = o; e < a.length; e++) {
            let t = a[e];
            if (t === `{`) r++;
            else if (t === `}`) r--;
            else if (r === 0) {
                if (t === `/` && a[e + 1] === `>`) return {
                    lineIndex: i,
                    columnEnd: e + 2,
                    isSelfClosing: !0
                };
                if (t === `>`) return {
                    lineIndex: i,
                    columnEnd: e + 1,
                    isSelfClosing: !1
                }
            }
        }
    }
}

function Ie(e, t, n, r) {
    let i = 1,
        a = RegExp(`<${t}(?=\\s|>|/>)`, `g`),
        o = RegExp(`</${t}\\s*>`, `g`);
    for (let t = n; t < e.length; t++) {
        let s = t === n ? r : 0,
            c = e[t].substring(s),
            l = [],
            u;
        for (a.lastIndex = 0;
            (u = a.exec(c)) !== null;) {
            let e = Fe([c], 0, u.index + u[0].length);
            e && !e.isSelfClosing && l.push({
                type: `open`,
                index: u.index,
                length: u[0].length
            })
        }
        for (o.lastIndex = 0;
            (u = o.exec(c)) !== null;) l.push({
            type: `close`,
            index: u.index,
            length: u[0].length
        });
        l.sort((e, t) => e.index - t.index);
        for (let e of l)
            if (e.type === `open`) i++;
            else if (e.type === `close` && (i--, i === 0)) return {
            lineIndex: t,
            columnEnd: s + e.index + e.length
        }
    }
}

function Le(e, t, n) {
    let r;
    for (let i = t; i >= 0; i--) {
        let a = e[i],
            o = /<([A-Za-z][A-Za-z0-9\-_.]*)/g,
            s;
        for (;
            (s = o.exec(a)) !== null;) {
            let o = s.index,
                c = s[1];
            if (a[o + 1] === `/` || !(i < t || i === t && o <= (n ?? a.length))) continue;
            let l = o + s[0].length,
                u = Fe(e, i, l);
            if (!u) continue;
            let d = i,
                f = u.columnEnd;
            if (!u.isSelfClosing) {
                let t = Ie(e, c, i, u.columnEnd);
                if (!t) continue;
                d = t.lineIndex, f = t.columnEnd
            }(i < t || i === t && o <= (n ?? a.length)) && (d > t || d === t && f >= (n ?? 0)) && (!r || d - i < r.closeLineIndex - r.lineIndex || d - i === r.closeLineIndex - r.lineIndex && f - o < r.closeColumnEnd - r.columnStart) && (r = {
                tagName: c,
                lineIndex: i,
                columnStart: o,
                columnEnd: u.columnEnd,
                isSelfClosing: u.isSelfClosing,
                closeLineIndex: d,
                closeColumnEnd: f
            })
        }
    }
    return r
}

function Re(e, t, n) {
    let r = RegExp(`<(${n})(?=\\s|>|/>)`, `i`);
    for (let n = t + 1; n < e.length && n < t + 50; n++) {
        let t = e[n],
            i = r.exec(t);
        if (i) {
            let t = i.index,
                r = i[1],
                a = t + i[0].length,
                o = Fe(e, n, a);
            if (!o) continue;
            let s = n,
                c = o.columnEnd;
            if (!o.isSelfClosing) {
                let t = Ie(e, r, n, o.columnEnd);
                if (!t) continue;
                s = t.lineIndex, c = t.columnEnd
            }
            return {
                tagName: r,
                lineIndex: n,
                columnStart: t,
                columnEnd: o.columnEnd,
                isSelfClosing: o.isSelfClosing,
                closeLineIndex: s,
                closeColumnEnd: c
            }
        }
    }
}

function ze(e, t, n, r, i) {
    if (t === r) return e[t].substring(n, i);
    let a = e[t].substring(n);
    for (let n = t + 1; n < r; n++) a += `
` + e[n];
    return a += `
` + e[r].substring(0, i), a
}

function Be(e, t, n = 10) {
    let r = e.split(`
`),
        i = Math.max(0, t - n - 1),
        a = Math.min(r.length - 1, t + n - 1),
        o = [];
    for (let e = i; e <= a; e++) {
        let n = e + 1,
            i = `${n===t?`>>>`:`   `} ${n.toString().padStart(4,` `)} | ${r[e]||``}`;
        o.push(i)
    }
    return o.join(`
`)
}
async function Ve(e) {
    try {
        let t = await fetch(e);
        if (!t.ok) throw Error(`Failed to load source map: ${t.status}`);
        return await t.json()
    } catch (t) {
        let n = t instanceof Error ? t.message : String(t);
        console.warn(`Error loading source map from`, e, n)
    }
}
var He = !1,
    Ue = new Map,
    We = 3e5,
    Ge = 1e3;
setInterval(() => {
    let e = Date.now();
    for (let [t, n] of Ue.entries()) e - n.timestamp > We && Ue.delete(t)
}, 6e4);
async function Ke() {
    if (!He) try {
        await Ne.SourceMapConsumer.initialize({
            "lib/mappings.wasm": `https://unpkg.com/source-map@0.7.6/lib/mappings.wasm`
        }), He = !0
    } catch (e) {
        console.warn(`Failed to initialize SourceMapConsumer:`, e);
        try {
            await Ne.SourceMapConsumer.initialize({}), He = !0
        } catch (e) {
            throw console.error(`SourceMapConsumer initialization failed completely:`, e), e
        }
    }
}

function qe(e) {
    if (!e || !e.stack) return `no-stack-${e?.message||`unknown`}`;
    let t = e.stack.split(`
`).slice(0, 6).map(e => e.replace(/\?t=\d+/g, ``).replace(/\?v=[\w\d]+/g, ``).replace(/\d{13,}/g, `TIMESTAMP`));
    return `${e.name||`Error`}-${e.message}-${t.join(`|`)}`
}
var Je = `preview-inject/`;

function Ye(e) {
    try {
        let t = new URL(e, window.location.href);
        return t.protocol !== `http:` && t.protocol !== `https:` ? null : (t.pathname.endsWith(`.map`) || (t.pathname += `.map`), t.hash = ``, t.toString())
    } catch {
        return null
    }
}
async function Xe(e, t = 10, n) {
    if (!e || !e.stack) return {
        errorMessage: e ?.message || ``,
        mappedStack: e ?.stack || ``,
        sourceContext: []
    };
    let r = qe(e);
    if (Ue.has(r)) {
        let e = Ue.get(r);
        return console.log(`Using cached error mapping for:`, r), e
    }
    if (Ue.size >= Ge) return null;
    await Ke();
    let i = e.stack.split(`
`),
        a = [],
        o = [],
        s = new Map,
        c = new Map,
        l = 0;
    for (let e of i) {
        let r = e.match(/at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)|at\s+(.+?):(\d+):(\d+)|([^@]*)@(.+?):(\d+):(\d+)/);
        if (!r) {
            a.push(e);
            continue
        }
        let i, u, d, f;
        r[1] ? (i = r[1], u = r[2], d = parseInt(r[3]), f = parseInt(r[4])) : r[5] ? (i = `<anonymous>`, u = r[5], d = parseInt(r[6]), f = parseInt(r[7])) : (i = r[8], u = r[9], d = parseInt(r[10]), f = parseInt(r[11]));
        try {
            let r = Ye(u);
            if (!r) {
                a.push(e);
                continue
            }
            let p = s.get(r);
            if (!p) {
                let t = await Ve(r);
                if (!t) {
                    a.push(e);
                    continue
                }
                p = await new Ne.SourceMapConsumer(t), s.set(r, p)
            }
            let m = p.originalPositionFor({
                line: d,
                column: f
            });
            if (m.source) {
                if (m.source.includes(Je)) continue;
                let e = m.source.split(`/`).filter(e => e !== `..`).join(`/`),
                    r = `    at ${m.name||i} (${e}:${m.line}:${m.column})`;
                if (a.push(r), m.line && m.column && l < t) {
                    l++;
                    try {
                        let t = await Ze(p, m.source, c);
                        if (t) {
                            let r = e.includes(`node_modules`),
                                i = /\.(tsx|jsx)$/.test(e),
                                a;
                            if (!r && i) {
                                let e = Qe(t, m.line, m.column, n);
                                e && (a = {
                                    tagName: e.tagName,
                                    code: e.code,
                                    context: e.context,
                                    startLine: e.startLine,
                                    endLine: e.endLine
                                })
                            }
                            let s = Be(t, m.line, r ? 1 : 10);
                            o.push({
                                file: e,
                                line: m.line,
                                column: m.column,
                                context: s,
                                closedBlock: a
                            })
                        }
                    } catch (e) {
                        console.warn(`Failed to extract source context:`, e)
                    }
                }
            } else a.push(e)
        } catch (t) {
            console.warn(`Failed to map stack line:`, e, t), a.push(e)
        }
    }
    for (let e of s.values()) e.destroy();
    let u = {
        errorMessage: e ?.message || ``,
        mappedStack: a.join(`
`),
        sourceContext: o
    };
    return u.timestamp = Date.now(), Ue.set(r, u), u
}
async function Ze(e, t, n) {
    if (n.has(t)) return n.get(t) || null;
    let r = e.sourceContentFor(t);
    return r ? (n.set(t, r), r) : null
}

function Qe(e, t, n, r) {
    let i = e.split(`
`),
        a = t - 1;
    if (a < 0 || a >= i.length) return;
    let o = Le(i, a, n);
    if (r && o) {
        let e = r.toLowerCase();
        if (e !== o.tagName.toLowerCase()) {
            let t = Re(i, a, e);
            t && (o = t)
        }
    } else if (!o) {
        let e = Pe(i, a, n);
        o = Le(i, e.lineIndex, e.column)
    }
    if (!o) return;
    let {
        tagName: s,
        lineIndex: c,
        columnStart: l,
        closeLineIndex: u,
        closeColumnEnd: d,
        isSelfClosing: f
    } = o;
    return {
        tagName: s,
        code: ze(i, c, l, u, d),
        context: i.slice(c, u + 1).join(`
`),
        startLine: c + 1,
        endLine: u + 1,
        isSelfClosing: f
    }
}
var $e = class {
    client;
    originalConsoleError;
    constructor() {
        let e = _();
        e.length > 0 && e.forEach(e => {
            e.type === `console.error` ? this.handleConsoleError(e.args) : e.type === `runtime` && this.handleError(e.args)
        }), this.client = new x(window.parent), this.originalConsoleError = console.error, this.initErrorHandlers()
    }
    initErrorHandlers() {
        window.addEventListener(`error`, this.handleError.bind(this)), window.addEventListener(`unhandledrejection`, this.handlePromiseRejection.bind(this)), this.interceptConsoleError()
    }
    async handleError(e) {
        let t = e.target;
        if (!(t && t instanceof HTMLElement && t.tagName && [`IMG`, `SCRIPT`, `LINK`, `VIDEO`, `AUDIO`, `SOURCE`, `IFRAME`].includes(t.tagName)) && e.error && e.error.stack) try {
            let t = await Xe(e.error);
            this.sendError(t)
        } catch (e) {
            console.warn(`Failed to map error stack:`, e)
        }
    }
    async handlePromiseRejection(e) {
        let t = e.reason instanceof Error ? e.reason : Error(String(e.reason));
        if (t.stack) try {
            let e = await Xe(t);
            this.sendError(e)
        } catch (e) {
            console.warn(`Failed to map promise rejection stack:`, e)
        }
    }
    interceptConsoleError() {
        console.error = (...e) => {
            this.originalConsoleError.apply(console, e);
            let t = e.find(e => e instanceof Error);
            if (t && t.stack) this.handleConsoleError(t);
            else if (e.length > 0) {
                let t = e.map(e => typeof e == `object` ? JSON.stringify(e) : String(e)).join(` `),
                    n = Error(t);
                this.handleConsoleError(n)
            }
        }
    }
    async handleConsoleError(e) {
        try {
            let t = await Xe(e);
            this.sendError(t)
        } catch (e) {
            console.warn(`Failed to map console error stack:`, e)
        }
    }
    reportError(e) {
        this.handleReactError(e)
    }
    async handleReactError(e) {
        try {
            let t = await Xe(e);
            this.sendError(t)
        } catch (e) {
            console.warn(`Failed to map React error stack:`, e)
        }
    }
    async sendError(e) {
        if (!e) console.warn(`error is too many`);
        else if (e.sourceContext.length !== 0) try {
            await this.client.post(`runtime-error`, e)
        } catch (e) {
            console.warn(`Failed to send error to parent:`, e)
        }
    }
    destroy() {
        console.error = this.originalConsoleError, this.client.destroy()
    }
};

function et() {
    let e = new $e;
    return window.runtimeErrorCollector = e, e
}
var tt = class {
    _client;
    constructor() {
        this._client = new x(window.parent), this._domContentLoadedListener()
    }
    _domContentLoadedListener() {
        let e = () => {
            console.log(`DOMContentLoaded`), this._client.post(`DOMContentLoaded`), document.removeEventListener(`DOMContentLoaded`, e)
        };
        document.readyState === `loading` ? document.addEventListener(`DOMContentLoaded`, e) : (console.log(`DOMContentLoaded`), this._client.post(`DOMContentLoaded`))
    }
};

function nt() {
    return new tt
}
var rt = e => {
        let t = ``;
        return e.startsWith(t) ? e.replaceAll(t, ``) || `/` : e || `/`
    },
    it = `modulepreload`,
    at = function(e) {
        return `/` + e
    },
    ot = {},
    st = {},
    ct = function(e) {
        return e.pathname.endsWith(`.css`)
    },
    lt = function(e, t, n) {
        if (t in e) return e[t];
        let r = n();
        if (!r) {
            e[t] = void 0;
            return
        }
        let i = r.then(() => {
            e[t] = void 0
        }, n => {
            throw delete e[t], n
        });
        return e[t] = i, i
    },
    ut = function(e, t, n) {
        let r = Promise.resolve();
        if (t && t.length > 0) {
            let e, i = document.querySelector(`meta[property=csp-nonce]`),
                a = i ?.nonce || i ?.getAttribute(`nonce`);

            function o(e) {
                return Promise.all(e.map(e => Promise.resolve(e).then(e => ({
                    status: `fulfilled`,
                    value: e
                }), e => ({
                    status: `rejected`,
                    reason: e
                }))))
            }

            function s(e) {
                return import.meta.resolve ? new URL(
                    import.meta.resolve(e)) : new URL(e,
                    import.meta.url)
            }
            r = o(t.map(t => {
                t = at(t, n);
                let r = s(t),
                    i = ct(r);
                return lt(ot, r.href, () => {
                    if (e === void 0) {
                        e = {
                            all: new Set,
                            styles: new Set
                        };
                        let t = document.getElementsByTagName(`link`);
                        for (let n = t.length - 1; n >= 0; n--) {
                            let r = t[n];
                            e.all.add(r.href), r.rel === `stylesheet` && e.styles.add(r.href)
                        }
                    }
                    let t = i ? e.styles : e.all,
                        n = i ? st[r.href] : void 0;
                    if (!n && t.has(r.href)) return;
                    let o = document.createElement(`link`);
                    if (o.rel = i ? `stylesheet` : it, i || (o.as = `script`), o.crossOrigin = ``, o.href = r.href, a && o.setAttribute(`nonce`, a), n && delete st[r.href], n ?.isConnected ? n.replaceWith(o) : document.head.appendChild(o), i) return new Promise((e, t) => {
                        let n = i => {
                            o.removeEventListener(`load`, n), o.removeEventListener(`error`, n), i.type === `error` ? (st[r.href] = o, t(Error(`Unable to preload CSS for ${r}`))) : e(i)
                        };
                        o.addEventListener(`load`, n), o.addEventListener(`error`, n)
                    })
                })
            }).filter(e => e !== void 0))
        }

        function i(e) {
            let t = new Event(`vite:preloadError`, {
                cancelable: !0
            });
            if (t.payload = e, window.dispatchEvent(t), !t.defaultPrevented) throw e
        }
        return r.then(t => {
            for (let e of t || []) e.status === `rejected` && i(e.reason);
            return e().catch(i)
        })
    };
async function dt() {
    await await ut(() => Promise.resolve().then(() => vs).then(e => e.navigatePromise), []).catch(e => (console.error(e), Promise.resolve(() => {}))), window.REACT_APP_ROUTER = {
        push: (e, t) => {
            window.REACT_APP_NAVIGATE(e, t)
        },
        replace: (e, t, n) => {
            window.REACT_APP_NAVIGATE(e, {
                replace: !0,
                ...n
            })
        },
        forward: () => {
            window.REACT_APP_NAVIGATE(1)
        },
        back: () => {
            window.REACT_APP_NAVIGATE(-1)
        },
        refresh: () => {
            window.REACT_APP_NAVIGATE(0)
        },
        prefetch: (e, t) => {
            window.REACT_APP_NAVIGATE(e, t)
        }
    }
}
var ft = new Promise(e => {
        dt().then(() => {
            e(window.REACT_APP_ROUTER)
        })
    }),
    pt = () => window.REACT_APP_ROUTER,
    mt = new x(window.parent),
    ht = async (e, t) => {
        await mt.post(`routeWillChange`, {
            next: rt(e)
        }, t)
    };

function gt(e) {
    let t = document.querySelector(e);
    t && t.scrollIntoView({
        behavior: `smooth`
    })
}

function _t() {
    let e = window.open;
    return window.open = function(t, n, r) {
        return t && typeof t == `string` && t.startsWith(`#`) ? (gt(t), null) : (e(t, `_blank`, r), null)
    }, () => {
        window.open = e
    }
}

function vt() {
    let e = async e => {
        let t = e.target.closest(`a`);
        if (!t || t.tagName !== `A`) return;
        let n = t.getAttribute(`href`);
        if (n && ![`#`, `javascript:void(0)`, ``].includes(n) && !n.startsWith(`#`)) {
            if (e.preventDefault(), n.startsWith(`/`)) {
                let e = pt();
                await ht(n, {
                    timeout: 500
                });
                let t = rt(n);
                e.push(t)
            } else window.open(t.href, `_blank`)
        }
    };
    return window.addEventListener(`click`, e, !0), () => {
        window.removeEventListener(`click`, e, !0)
    }
}
var yt = e => e.startsWith(`http://`) || e.startsWith(`https://`);

function bt(e) {
    return !e || typeof e != `string` ? !1 : e.indexOf(`accounts.google.com`) !== -1 || e.indexOf(`googleapis.com/oauth`) !== -1 || e.indexOf(`/auth/`) !== -1 && e.indexOf(`provider=google`) !== -1
}

function xt() {
    let e = () => {
        let e = pt(),
            t = e.push;
        e.push = async function(e, n, r) {
            return yt(e) ? (window.open(e, `_blank`), Promise.resolve(!1)) : (await ht(e, {
                timeout: 500
            }), t.call(this, e, n, r))
        };
        let n = e.replace;
        e.replace = async function(e, t, r) {
            return yt(e) ? (window.open(e, `_blank`), Promise.resolve(!1)) : (await ht(e, {
                timeout: 500
            }), n.call(this, e, t, r))
        }
    };
    return window.addEventListener(`load`, e), () => {
        window.removeEventListener(`load`, e)
    }
}

function St() {
    if (!(`navigation` in window)) return () => {};
    let e = e => {
        bt(e.destination.url) && mt.post(`google-auth-blocked`, {
            url: e.destination.url || ``
        })
    };
    return window.navigation.addEventListener(`navigate`, e), () => {
        window.navigation.removeEventListener(`navigate`, e)
    }
}
async function Ct() {
    await ft;
    let e = _t(),
        t = vt(),
        n = xt(),
        r = St();
    return () => {
        mt.destroy(), e(), t(), n(), r()
    }
}

function wt(e) {
    return e === `/*` || !e.endsWith(`/*`) ? e : e.slice(0, -2)
}

function Tt(e) {
    let t = [],
        n = 0;

    function r(e, i) {
        let {
            path: a = ``,
            children: o,
            index: s
        } = e;
        n++;
        let c = s === !0 || a === ``,
            l = a && a[0] === `/`,
            u = c ? i.path : `${i.path}/${a}`,
            d = l && !c ? a : u,
            f = {
                id: n,
                parentId: i.id,
                path: `/` + d.split(`/`).filter(Boolean).join(`/`)
            };
        if (/\*/.test(f.path) || t.push(f), o) {
            let e = { ...f,
                path: wt(f.path)
            };
            o.forEach(t => r(t, e))
        }
    }
    e.forEach(e => r(e, {
        id: 0,
        path: ``,
        parentId: 0
    }));
    let i = new Set;
    return t = t.filter(e => !i.has(e.path) && (i.add(e.path), !0)), t
}
async function Et() {
    return Tt(await ut(() => Promise.resolve().then(() => gs).then(e => e.default), void 0).catch(e => []))
}
async function Dt() {
    let e = new x(window.parent),
        t = await Et();
    window.REACT_APP_ROUTES = t, e.post(`routes`, {
        routes: t
    }), e.on(`getRouteInfo`, async e => t), await ft, e.on(`routeAction`, async e => {
        let t = pt(),
            {
                action: n,
                route: r
            } = e;
        switch (n) {
            case `goForward`:
                t.forward();
                break;
            case `goBack`:
                t.back();
                break;
            case `refresh`:
                t.refresh();
                break;
            case `goTo`:
                r && t.push(r);
                break;
            default:
                console.warn(`Unknown action:`, n)
        }
    });

    function n() {
        let t = window.history.state ?.index ?? 0,
            n = window.history.length > t + 1,
            r = t > 0,
            i = window.location.pathname;
        e.post(`updateNavigationState`, {
            canGoForward: n,
            canGoBack: r,
            currentRoute: rt(i)
        })
    }

    function r() {
        let t = new MutationObserver(t => {
                t.forEach(t => {
                    (t.type === `childList` || t.type === `characterData`) && e.post(`titleChanged`, {
                        title: document.title
                    })
                })
            }),
            n = document.querySelector(`title`);
        return e.post(`titleChanged`, {
            title: document.title
        }), n && t.observe(n, {
            childList: !0,
            characterData: !0,
            subtree: !0
        }), t
    }
    let i = r();

    function a() {
        i.disconnect(), setTimeout(() => {
            i = r()
        }, 100)
    }
    let o = window.history.pushState,
        s = window.history.replaceState,
        c = window.history.go,
        l = window.history.back,
        u = window.history.forward;
    return window.history.pushState = function(e, t, r) {
        o.apply(this, arguments), n(), a()
    }, window.history.replaceState = function(e, t, r) {
        s.apply(this, arguments), n(), a()
    }, window.history.go = function(e) {
        c.apply(this, arguments), setTimeout(() => {
            n(), a()
        }, 100)
    }, window.history.back = function() {
        l.apply(this, arguments), setTimeout(() => {
            n(), a()
        }, 100)
    }, window.history.forward = function() {
        u.apply(this, arguments), setTimeout(() => {
            n(), a()
        }, 100)
    }, {
        destroy: () => {
            e.destroy(), i.disconnect()
        }
    }
}
var Ot = o((e => {
        var t = Symbol.for(`react.transitional.element`),
            n = Symbol.for(`react.portal`),
            r = Symbol.for(`react.fragment`),
            i = Symbol.for(`react.strict_mode`),
            a = Symbol.for(`react.profiler`),
            o = Symbol.for(`react.consumer`),
            s = Symbol.for(`react.context`),
            c = Symbol.for(`react.forward_ref`),
            l = Symbol.for(`react.suspense`),
            u = Symbol.for(`react.memo`),
            d = Symbol.for(`react.lazy`),
            f = Symbol.for(`react.activity`),
            p = Symbol.for(`react.view_transition`),
            m = Symbol.iterator;

        function h(e) {
            return typeof e != `object` || !e ? null : (e = m && e[m] || e[`@@iterator`], typeof e == `function` ? e : null)
        }
        var g = {
                isMounted: function() {
                    return !1
                },
                enqueueForceUpdate: function() {},
                enqueueReplaceState: function() {},
                enqueueSetState: function() {}
            },
            _ = Object.assign,
            v = {};

        function y(e, t, n) {
            this.props = e, this.context = t, this.refs = v, this.updater = n || g
        }
        y.prototype.isReactComponent = {}, y.prototype.setState = function(e, t) {
            if (typeof e != `object` && typeof e != `function` && e != null) throw Error(`takes an object of state variables to update or a function which returns an object of state variables.`);
            this.updater.enqueueSetState(this, e, t, `setState`)
        }, y.prototype.forceUpdate = function(e) {
            this.updater.enqueueForceUpdate(this, e, `forceUpdate`)
        };

        function b() {}
        b.prototype = y.prototype;

        function ee(e, t, n) {
            this.props = e, this.context = t, this.refs = v, this.updater = n || g
        }
        var x = ee.prototype = new b;
        x.constructor = ee, _(x, y.prototype), x.isPureReactComponent = !0;
        var S = Array.isArray;

        function C() {}
        var w = {
                H: null,
                A: null,
                T: null,
                S: null
            },
            T = Object.prototype.hasOwnProperty;

        function te(e, n, r) {
            var i = r.ref;
            return {
                $$typeof: t,
                type: e,
                key: n,
                ref: i === void 0 ? null : i,
                props: r
            }
        }

        function ne(e, t) {
            return te(e.type, t, e.props)
        }

        function re(e) {
            return typeof e == `object` && !!e && e.$$typeof === t
        }

        function ie(e) {
            var t = {
                "=": `=0`,
                ":": `=2`
            };
            return `$` + e.replace(/[=:]/g, function(e) {
                return t[e]
            })
        }
        var ae = /\/+/g;

        function oe(e, t) {
            return typeof e == `object` && e && e.key != null ? ie(`` + e.key) : t.toString(36)
        }

        function se(e) {
            switch (e.status) {
                case `fulfilled`:
                    return e.value;
                case `rejected`:
                    throw e.reason;
                default:
                    switch (typeof e.status == `string` ? e.then(C, C) : (e.status = `pending`, e.then(function(t) {
                        e.status === `pending` && (e.status = `fulfilled`, e.value = t)
                    }, function(t) {
                        e.status === `pending` && (e.status = `rejected`, e.reason = t)
                    })), e.status) {
                        case `fulfilled`:
                            return e.value;
                        case `rejected`:
                            throw e.reason
                    }
            }
            throw e
        }

        function ce(e, r, i, a, o) {
            var s = typeof e;
            (s === `undefined` || s === `boolean`) && (e = null);
            var c = !1;
            if (e === null) c = !0;
            else switch (s) {
                case `bigint`:
                case `string`:
                case `number`:
                    c = !0;
                    break;
                case `object`:
                    switch (e.$$typeof) {
                        case t:
                        case n:
                            c = !0;
                            break;
                        case d:
                            return c = e._init, ce(c(e._payload), r, i, a, o)
                    }
            }
            if (c) return o = o(e), c = a === `` ? `.` + oe(e, 0) : a, S(o) ? (i = ``, c != null && (i = c.replace(ae, `$&/`) + `/`), ce(o, r, i, ``, function(e) {
                return e
            })) : o != null && (re(o) && (o = ne(o, i + (o.key == null || e && e.key === o.key ? `` : (`` + o.key).replace(ae, `$&/`) + `/`) + c)), r.push(o)), 1;
            c = 0;
            var l = a === `` ? `.` : a + `:`;
            if (S(e))
                for (var u = 0; u < e.length; u++) a = e[u], s = l + oe(a, u), c += ce(a, r, i, s, o);
            else if (u = h(e), typeof u == `function`)
                for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + oe(a, u++), c += ce(a, r, i, s, o);
            else if (s === `object`) {
                if (typeof e.then == `function`) return ce(se(e), r, i, a, o);
                throw r = String(e), Error(`Objects are not valid as a React child (found: ` + (r === `[object Object]` ? `object with keys {` + Object.keys(e).join(`, `) + `}` : r) + `). If you meant to render a collection of children, use an array instead.`)
            }
            return c
        }

        function le(e, t, n) {
            if (e == null) return e;
            var r = [],
                i = 0;
            return ce(e, r, ``, ``, function(e) {
                return t.call(n, e, i++)
            }), r
        }

        function ue(e) {
            if (e._status === -1) {
                var t = (0, e._result)();
                t.then(function(n) {
                    (e._status === 0 || e._status === -1) && (e._status = 1, e._result = n, t.status === void 0 && (t.status = `fulfilled`, t.value = n))
                }, function(n) {
                    (e._status === 0 || e._status === -1) && (e._status = 2, e._result = n, t.status === void 0 && (t.status = `rejected`, t.reason = n))
                }), e._status === -1 && (e._status = 0, e._result = t)
            }
            if (e._status === 1) return e._result.default;
            throw e._result
        }
        var de = typeof reportError == `function` ? reportError : function(e) {
            if (typeof window == `object` && typeof window.ErrorEvent == `function`) {
                var t = new window.ErrorEvent(`error`, {
                    bubbles: !0,
                    cancelable: !0,
                    message: typeof e == `object` && e && typeof e.message == `string` ? String(e.message) : String(e),
                    error: e
                });
                if (!window.dispatchEvent(t)) return
            } else if (typeof process == `object` && typeof process.emit == `function`) {
                process.emit(`uncaughtException`, e);
                return
            }
            console.error(e)
        };

        function fe(e) {
            var t = w.T,
                n = {};
            n.types = t === null ? null : t.types, w.T = n;
            try {
                var r = e(),
                    i = w.S;
                i !== null && i(n, r), typeof r == `object` && r && typeof r.then == `function` && r.then(C, de)
            } catch (e) {
                de(e)
            } finally {
                t !== null && n.types !== null && (t.types = n.types), w.T = t
            }
        }

        function pe(e) {
            var t = w.T;
            if (t !== null) {
                var n = t.types;
                n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e)
            } else fe(pe.bind(null, e))
        }
        var me = {
            map: le,
            forEach: function(e, t, n) {
                le(e, function() {
                    t.apply(this, arguments)
                }, n)
            },
            count: function(e) {
                var t = 0;
                return le(e, function() {
                    t++
                }), t
            },
            toArray: function(e) {
                return le(e, function(e) {
                    return e
                }) || []
            },
            only: function(e) {
                if (!re(e)) throw Error(`React.Children.only expected to receive a single React element child.`);
                return e
            }
        };
        e.Activity = f, e.Children = me, e.Component = y, e.Fragment = r, e.Profiler = a, e.PureComponent = ee, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = w, e.__COMPILER_RUNTIME = {
            __proto__: null,
            c: function(e) {
                return w.H.useMemoCache(e)
            }
        }, e.addTransitionType = pe, e.cache = function(e) {
            return function() {
                return e.apply(null, arguments)
            }
        }, e.cacheSignal = function() {
            return null
        }, e.cloneElement = function(e, t, n) {
            if (e == null) throw Error(`The argument must be a React element, but you passed ` + e + `.`);
            var r = _({}, e.props),
                i = e.key;
            if (t != null)
                for (a in t.key !== void 0 && (i = `` + t.key), t) !T.call(t, a) || a === `key` || a === `__self` || a === `__source` || a === `ref` && t.ref === void 0 || (r[a] = t[a]);
            var a = arguments.length - 2;
            if (a === 1) r.children = n;
            else if (1 < a) {
                for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
                r.children = o
            }
            return te(e.type, i, r)
        }, e.createContext = function(e) {
            return e = {
                $$typeof: s,
                _currentValue: e,
                _currentValue2: e,
                _threadCount: 0,
                Provider: null,
                Consumer: null
            }, e.Provider = e, e.Consumer = {
                $$typeof: o,
                _context: e
            }, e
        }, e.createElement = function(e, t, n) {
            var r, i = {},
                a = null;
            if (t != null)
                for (r in t.key !== void 0 && (a = `` + t.key), t) T.call(t, r) && r !== `key` && r !== `__self` && r !== `__source` && (i[r] = t[r]);
            var o = arguments.length - 2;
            if (o === 1) i.children = n;
            else if (1 < o) {
                for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
                i.children = s
            }
            if (e && e.defaultProps)
                for (r in o = e.defaultProps, o) i[r] === void 0 && (i[r] = o[r]);
            return te(e, a, i)
        }, e.createRef = function() {
            return {
                current: null
            }
        }, e.forwardRef = function(e) {
            return {
                $$typeof: c,
                render: e
            }
        }, e.isValidElement = re, e.lazy = function(e) {
            return {
                $$typeof: d,
                _payload: {
                    _status: -1,
                    _result: e
                },
                _init: ue
            }
        }, e.memo = function(e, t) {
            return {
                $$typeof: u,
                type: e,
                compare: t === void 0 ? null : t
            }
        }, e.startTransition = fe, e.unstable_useCacheRefresh = function() {
            return w.H.useCacheRefresh()
        }, e.use = function(e) {
            return w.H.use(e)
        }, e.useActionState = function(e, t, n) {
            return w.H.useActionState(e, t, n)
        }, e.useCallback = function(e, t) {
            return w.H.useCallback(e, t)
        }, e.useContext = function(e) {
            return w.H.useContext(e)
        }, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
            return w.H.useDeferredValue(e, t)
        }, e.useEffect = function(e, t) {
            return w.H.useEffect(e, t)
        }, e.useEffectEvent = function(e) {
            return w.H.useEffectEvent(e)
        }, e.useId = function() {
            return w.H.useId()
        }, e.useImperativeHandle = function(e, t, n) {
            return w.H.useImperativeHandle(e, t, n)
        }, e.useInsertionEffect = function(e, t) {
            return w.H.useInsertionEffect(e, t)
        }, e.useLayoutEffect = function(e, t) {
            return w.H.useLayoutEffect(e, t)
        }, e.useMemo = function(e, t) {
            return w.H.useMemo(e, t)
        }, e.useOptimistic = function(e, t) {
            return w.H.useOptimistic(e, t)
        }, e.useReducer = function(e, t, n) {
            return w.H.useReducer(e, t, n)
        }, e.useRef = function(e) {
            return w.H.useRef(e)
        }, e.useState = function(e) {
            return w.H.useState(e)
        }, e.useSyncExternalStore = function(e, t, n) {
            return w.H.useSyncExternalStore(e, t, n)
        }, e.useTransition = function() {
            return w.H.useTransition()
        }, e.version = `19.3.1`
    })),
    kt = o(((e, t) => {
        t.exports = Ot()
    })),
    At = o((e => {
        var t = Symbol.for(`react.transitional.element`),
            n = Symbol.for(`react.fragment`);

        function r(e, n, r) {
            var i = null;
            if (r !== void 0 && (i = `` + r), n.key !== void 0 && (i = `` + n.key), `key` in n)
                for (var a in r = {}, n) a !== `key` && (r[a] = n[a]);
            else r = n;
            return n = r.ref, {
                $$typeof: t,
                type: e,
                key: i,
                ref: n === void 0 ? null : n,
                props: r
            }
        }
        e.Fragment = n, e.jsx = r, e.jsxs = r
    })),
    jt = o(((e, t) => {
        t.exports = At()
    })),
    Mt = o((e => {
        e.Fragment = Symbol.for(`react.fragment`), e.jsxDEV = void 0
    })),
    Nt = o(((e, t) => {
        t.exports = Mt()
    })),
    k = l(kt(), 1),
    A = l(jt(), 1);
Nt();
var Pt = class {
        static getFiberFromDOMNode(e) {
            if (!e) return null;
            let t = Object.keys(e).find(e => e.startsWith(`__reactFiber$`) || e.startsWith(`__reactInternalInstance$`));
            return t ? e[t] : null
        }
    },
    Ft = new WeakMap,
    It = new WeakMap,
    Lt = new WeakMap,
    Rt = new WeakMap,
    zt = new WeakMap,
    Bt = new WeakMap,
    Vt = (e, t) => {
        try {
            It.set(e, t);
            let n = Pt.getFiberFromDOMNode(e);
            n && Ft.set(n, t)
        } catch {}
    },
    Ht = (e, t) => {
        if (!e) return e => {
            e instanceof HTMLElement && Vt(e, t)
        };
        if (typeof e == `function`) {
            let n = Rt.get(e);
            n || (n = [], Rt.set(e, n)), n.push(t);
            let r = Lt.get(e);
            return r || (r = t => {
                if (t instanceof HTMLElement) {
                    let n = Rt.get(e);
                    n && n.length > 0 && Vt(t, n.shift())
                }
                e(t)
            }, Lt.set(e, r)), r
        }
        if (e && typeof e == `object` && `current` in e) {
            Bt.set(e, t);
            let n = zt.get(e);
            return n || (n = t => {
                if (t instanceof HTMLElement) {
                    let n = Bt.get(e);
                    n && Vt(t, n)
                }
                e.current = t
            }, zt.set(e, n)), n
        }
    };

function Ut() {
    let e = k.createElement,
        t = A.jsx,
        n = A.jsxs,
        r = (e, t, n) => {
            if (!e) return;
            let r = e.default;
            try {
                Object.defineProperty(r, t, {
                    configurable: !0,
                    writable: !0,
                    value: n
                })
            } catch (e) {
                console.warn(`[Debug Source] Failed to override ${String(t)}:`, e)
            }
        },
        i = () => {
            let e = Error();
            return () => e
        },
        a = e => typeof e == `string`;
    k.default.createElement = function(t, n, ...r) {
        if (!a(t) && typeof t != `function`) return e(t, n, ...r);
        let o = i(),
            s = n ? { ...n
            } : {},
            c = Ht(s.ref, o);
        return c && (s.ref = c), e(t, s, ...r)
    }, r(A, `jsx`, function(e, n, r) {
        if (!a(e) && typeof e != `function`) return t(e, n, r);
        let o = i(),
            s = n ? { ...n
            } : {},
            c = Ht(s.ref, o);
        return c && (s.ref = c), t(e, s, r)
    }), r(A, `jsxs`, function(e, t, r) {
        if (!a(e) && typeof e != `function`) return n(e, t, r);
        let o = i(),
            s = t ? { ...t
            } : {},
            c = Ht(s.ref, o);
        return c && (s.ref = c), n(e, s, r)
    })
}

function Wt(e) {
    let t = document.querySelector(e);
    if (!t) return null;
    let n = t.tagName.toLowerCase(),
        r = It.get(t);
    if (r) return {
        element: t,
        tagName: n,
        debugError: r()
    };
    let i = Pt.getFiberFromDOMNode(t);
    if (i) {
        let e = Ft.get(i);
        if (e) return {
            element: t,
            tagName: n,
            debugError: e()
        }
    }
    return null
}
Ut();

function Gt() {
    let e = new WeakMap,
        t = new x(window.parent);
    return t.on(`get-element-source`, async ({
        selector: t
    }) => {
        let n = Wt(t);
        if (!n) return null;
        let {
            element: r,
            tagName: i,
            debugError: a
        } = n;
        if (e.has(r)) return e.get(r);
        let o = await Xe(a, 10, i);
        if (!o) return null;
        let s = { ...o.sourceContext.filter(e => !e.file.includes(`node_modules`))[0],
            domInfo: {
                tagName: r.tagName,
                textContent: r.textContent.slice(0, 300)
            }
        };
        return e.set(r, s), s
    }), () => {
        t.destroy()
    }
}
var Kt = `https://static.readdy.ai`,
    qt = `/anim/latest/meta.json`,
    Jt = {
        js: `/anim/latest/dist/full.js`,
        css: `/anim/latest/dist/full.css`
    },
    Yt = `readdy-anim-runtime-css`,
    Xt = `readdy-anim-runtime-js`,
    Zt = `preview-animation:result`;

function j(e, t, n) {
    return {
        type: Zt,
        ok: t,
        animationId: e.animationId,
        target: e.target,
        reason: n
    }
}
var Qt = class {
    runtimeLoadPromise = null;
    metaPromise = null;
    async ensureLoaded() {
        return window.ReaddyAnim ? window.ReaddyAnim : (this.runtimeLoadPromise ||= this.loadRuntimeAssets().catch(e => {
            throw this.runtimeLoadPromise = null, e
        }), this.runtimeLoadPromise)
    }
    async loadRuntimeAssets() {
        let e = await this.getRuntimeMeta();
        if (await this.ensureCssLoaded(e), await this.ensureScriptLoaded(e), !window.ReaddyAnim) throw Error(`Animation runtime loaded but window.ReaddyAnim is missing`);
        return window.ReaddyAnim
    }
    getRuntimeMeta() {
        return this.metaPromise ||= this.fetchRuntimeMeta().catch(e => {
            throw this.metaPromise = null, e
        }), this.metaPromise
    }
    async fetchRuntimeMeta() {
        let e = `${Kt}${qt}?t=${Date.now()}`;
        try {
            let t = await fetch(e, {
                method: `GET`,
                cache: `no-store`
            });
            if (!t.ok) throw Error(`Failed to load animation runtime meta: ${t.status}`);
            let n = await t.json();
            if (!n.js || !n.css) throw Error(`Invalid animation runtime meta response`);
            return n
        } catch (e) {
            return console.warn(`Failed to load animation runtime meta, using fallback assets`, e), {
                version: `latest`,
                buildTime: ``,
                js: Jt.js,
                css: Jt.css
            }
        }
    }
    ensureCssLoaded(e) {
        let t = this.resolveAssetUrl(e.css),
            n = document.getElementById(Yt);
        if (n ?.dataset.loaded === `true` && n.href === t) return Promise.resolve();
        if (n) {
            if (n.href !== t) n.remove();
            else return this.waitForAssetLoad(n)
        }
        let r = document.createElement(`link`);
        return r.id = Yt, r.rel = `stylesheet`, r.href = t, document.head.appendChild(r), this.waitForAssetLoad(r)
    }
    ensureScriptLoaded(e) {
        let t = this.resolveAssetUrl(e.js),
            n = document.getElementById(Xt);
        if (n ?.dataset.loaded === `true` && n.src === t && window.ReaddyAnim) return Promise.resolve();
        if (n) {
            if (n.src !== t) n.remove();
            else return this.waitForAssetLoad(n)
        }
        let r = document.createElement(`script`);
        return r.id = Xt, r.src = t, r.async = !0, document.head.appendChild(r), this.waitForAssetLoad(r)
    }
    resolveAssetUrl(e) {
        return new URL(e, Kt).toString()
    }
    waitForAssetLoad(e) {
        return new Promise((t, n) => {
            let r = `href` in e ? e.href : e.src;
            if (e.dataset.loaded === `true`) {
                t();
                return
            }
            let i = () => {
                    e.removeEventListener(`load`, a), e.removeEventListener(`error`, o)
                },
                a = () => {
                    i(), e.dataset.loaded = `true`, t()
                },
                o = () => {
                    i(), n(Error(`Failed to load animation runtime asset: ${r}`))
                };
            e.addEventListener(`load`, a, {
                once: !0
            }), e.addEventListener(`error`, o, {
                once: !0
            })
        })
    }
};

function $t(e) {
    if (!e) return null;
    if (e.selector) try {
        let t = document.querySelector(e.selector);
        if (t instanceof HTMLElement) return t
    } catch {
        console.warn(`Invalid animation target selector`, e.selector)
    }
    if (e.nodeId) {
        let t = document.querySelector(`[data-node-id="${CSS.escape(e.nodeId)}"]`);
        if (t instanceof HTMLElement) return t
    }
    return null
}
var en = class {
    client;
    runtimeLoader = new Qt;
    activeAnimations = new Map;
    cleanupCallbacks = [];
    detachObserver = null;
    constructor() {
        this.client = new x(window.parent), this.bindMessages(), this.setupLifecycleCleanup()
    }
    bindMessages() {
        this.client.on(`preload-animation-runtime`, async () => (await this.runtimeLoader.ensureLoaded(), {
            ok: !0
        })), this.client.on(`preview-animation`, async e => {
            let t = await this.previewAnimation(e);
            return this.emitResult(t), t
        }), this.client.on(`clear-animation`, async e => ({
            ok: !0,
            cleared: await this.clearByTarget(e ?.target)
        }))
    }
    setupLifecycleCleanup() {
        let e = () => {
            this.clearAllAnimations()
        };
        this.addCleanupListener(window, `pagehide`, e), this.addCleanupListener(window, `beforeunload`, e), this.addCleanupListener(window, `popstate`, e);
        let t = t => {
            let n = window.history[t];
            window.history[t] = ((...t) => (e(), n.apply(window.history, t))), this.cleanupCallbacks.push(() => {
                window.history[t] = n
            })
        };
        t(`pushState`), t(`replaceState`), this.detachObserver = new MutationObserver(() => {
            this.clearDetachedAnimations()
        }), this.detachObserver.observe(document.documentElement, {
            childList: !0,
            subtree: !0
        })
    }
    addCleanupListener(e, t, n) {
        e.addEventListener(t, n), this.cleanupCallbacks.push(() => {
            e.removeEventListener(t, n)
        })
    }
    emitResult(e) {
        window.parent.postMessage({
            type: Zt,
            data: e
        }, `*`)
    }
    async previewAnimation(e) {
        let t = $t(e.target);
        if (!t) return j(e, !1, `Target element not found`);
        try {
            let n = (await this.runtimeLoader.ensureLoaded())[e.animationId];
            return n ? (await this.clearAnimationOnElement(t) && this.forceAnimationRestart(t), await n.init(t, e.options), this.activeAnimations.set(t, e.animationId), j(e, !0)) : j(e, !1, `Animation not found: ${e.animationId}`)
        } catch (t) {
            return j(e, !1, t instanceof Error ? t.message : `Unknown error`)
        }
    }
    async clearByTarget(e) {
        if (!e) return this.clearAllAnimations();
        let t = $t(e);
        return t ? (await this.clearAnimationOnElement(t), 1) : 0
    }
    forceAnimationRestart(e) {
        e.offsetWidth
    }
    async clearAnimationOnElement(e) {
        let t = this.activeAnimations.get(e);
        if (!t) return null;
        let n = window.ReaddyAnim ?.[t];
        if (this.activeAnimations.delete(e), !n ?.destroy) return t;
        try {
            await n.destroy(e)
        } catch (e) {
            console.warn(`Failed to destroy animation`, {
                animationId: t,
                error: e
            })
        }
        return t
    }
    async clearAllAnimations() {
        let e = Array.from(this.activeAnimations.keys());
        return await Promise.all(e.map(e => this.clearAnimationOnElement(e))), e.length
    }
    async clearDetachedAnimations() {
        let e = Array.from(this.activeAnimations.keys()).filter(e => !e.isConnected);
        await Promise.all(e.map(e => this.clearAnimationOnElement(e)))
    }
    destroy() {
        this.clearAllAnimations(), this.client.destroy(), this.detachObserver ?.disconnect(), this.cleanupCallbacks.forEach(e => e())
    }
};

function tn() {
    return new en
}
console.log(`Is preview build:`, !0);
async function nn() {
    E(), et(), Ct(), nt(), Dt(), Gt(), tn()
}
nn();
var rn = `__READDY_PUBLIC_PROJECT_CONFIG_REQUESTS__`;

function an() {
    let e = globalThis;
    return e[rn] || (e[rn] = new Map), e[rn]
}

function on(e) {
    let t = `https://readdy.ai/api/public/user/is_free?projectId=${encodeURIComponent(e)}`,
        n = an(),
        r = n.get(t);
    if (r) return r;
    let i = fetch(t).then(async e => {
        if (!e.ok) return null;
        let t = await e.json();
        return t.code === `OK` ? t.data : null
    }).catch(() => null);
    return n.set(t, i), i
}
var sn, cn = {
        colors: {
            text: `#5D5D5D`,
            white: `#FFFFFF`,
            border: `rgba(0, 10, 36, 0.08)`
        },
        font: {
            family: `"Geist"`,
            weight: `600`,
            size: {
                normal: `14px`,
                button: `14px`
            },
            lineHeight: `20px`
        },
        button: {
            gradient: `linear-gradient(180deg, #A797FF 0%, #7057FF 100%)`
        },
        shadow: `0px 8px 12px 0px rgba(9, 10, 20, 0.06)`,
        zIndex: `${2**53-1}`
    },
    ln = {
        close: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%232D303D%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cline%20x1%3D%2218%22%20y1%3D%226%22%20x2%3D%226%22%20y2%3D%2218%22%2F%3E%3Cline%20x1%3D%226%22%20y1%3D%226%22%20x2%3D%2218%22%20y2%3D%2218%22%2F%3E%3C%2Fsvg%3E`,
        generate: `data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20fill-rule%3D%22evenodd%22%20d%3D%22M4.87%204.94c.227-.71%201.21-.723%201.456-.02l1.177%203.378%203.101%201.013c.708.231.714%201.216.01%201.455l-3.183%201.082-1.105%203.17c-.245.704-1.23.69-1.455-.02l-.989-3.107-3.367-1.203c-.702-.25-.68-1.234.04-1.455l3.282-1.016%201.043-3.277Z%22%20fill%3D%22%23FFF%22%2F%3E%3Cpath%20fill-rule%3D%22evenodd%22%20d%3D%22M12.238%201.3c.167-.667%201.1-.667%201.266%200l.388%201.551%201.55.388c.666.166.667%201.1%200%201.266l-1.55.388-.388%201.55c-.167.666-1.1.667-1.266%200l-.388-1.55-1.55-.388c-.667-.166-.667-1.1%200-1.266l1.55-.388.388-1.551Z%22%20fill%3D%22%23FFF%22%2F%3E%3C%2Fsvg%3E`
    },
    un = {
        readdyLogo: `https://public.readdy.ai/gen_page/readdy-logo.png`,
        watermarkLogo: `https://public.readdy.ai/gen_page/watermark.png`,
        watermarkEvents: `https://static.readdy.ai/branding/watermark-events.v1.js`,
        readdyLink: `https://readdy.ai?ref=b`,
        fontStylesheet: `https://fonts.googleapis.com/css2?family=Geist:wght@600&display=swap`
    },
    dn = {
        en: {
            prefix: `This Website is Made with`,
            suffix: `. You can also get one like this in minutes`,
            button: `Get one for FREE`
        },
        zh: {
            prefix: `本网站来自`,
            suffix: `你也可以在几分钟内拥有同样的页面`,
            button: `立即免费拥有`
        }
    },
    fn = () => navigator.language ?.toLowerCase().startsWith(`zh`) ?? !1,
    pn = () => fn() ? dn.zh : dn.en,
    mn = () => window.innerWidth > 768 && !(`ontouchstart` in window),
    hn = () => {
        let e = window.location.hostname;
        return [`readdy.ai`, `dev.readdy.ai`, `localhost`].some(t => e === t || e.endsWith(`.${t}`))
    };

function gn() {
    sn ??= new Promise(e => {
        let t = document.createElement(`script`);
        t.src = un.watermarkEvents, t.async = !0, t.onload = () => e(window.ReaddyWatermarkEvents), t.onerror = () => e(void 0), document.head.appendChild(t)
    }).catch(() => void 0)
}

function _n(e) {
    sn ?.then(t => t ?.track(e)).catch(() => void 0)
}

function vn(e, t) {
    Object.assign(e.style, t)
}

function yn(e, t = `0`) {
    vn(e, {
        color: cn.colors.text,
        fontFamily: cn.font.family,
        fontSize: cn.font.size.normal,
        lineHeight: cn.font.lineHeight,
        fontWeight: cn.font.weight,
        whiteSpace: `nowrap`,
        marginRight: t
    })
}

function bn(e, t = `row`) {
    vn(e, {
        display: `flex`,
        flexDirection: t,
        alignItems: `center`,
        justifyContent: `center`
    })
}

function xn() {
    if (hn()) return;
    async function e(e) {
        let t = await on(e);
        return t ? typeof t.show_watermark == `boolean` ? !t.show_watermark : !t.is_free : !0
    }

    function t() {
        document.querySelector(`link[rel="icon"]`) ?.remove();
        let e = document.createElement(`link`);
        e.type = `image/png`, e.rel = `icon`, e.href = un.readdyLogo, document.head.appendChild(e);
        let t = document.createElement(`link`);
        t.rel = `stylesheet`, t.href = un.fontStylesheet, document.head.appendChild(t)
    }

    function n(e) {
        _n(e), window.open(un.readdyLink, `_blank`)
    }

    function r() {
        let e = document.createElement(`div`);
        e.id = `close-button`, vn(e, {
            position: `absolute`,
            top: `-12px`,
            right: `-12px`,
            width: `32px`,
            height: `32px`,
            backgroundColor: cn.colors.white,
            borderRadius: `50%`,
            borderStyle: `solid`,
            borderWidth: `1px`,
            borderColor: cn.colors.border,
            cursor: `pointer`,
            boxShadow: cn.shadow
        }), bn(e);
        let t = document.createElement(`img`);
        return t.src = ln.close, vn(t, {
            width: `24px`,
            height: `24px`
        }), e.appendChild(t), e.addEventListener(`click`, e => {
            e.stopPropagation(), _n(`watermark_close_button_click`), document.getElementById(`watermark`) ?.remove()
        }), e
    }

    function i(e) {
        let t = document.createElement(`div`);
        t.id = `generate-button`, vn(t, {
            padding: e ? `8px 16px` : `10px 20px`,
            background: cn.button.gradient,
            borderRadius: `999px`,
            border: `none`,
            gap: `6px`,
            cursor: `pointer`,
            marginLeft: e ? `12px` : `0`,
            whiteSpace: `nowrap`,
            width: e ? `auto` : `100%`
        }), bn(t);
        let r = document.createElement(`img`);
        r.src = ln.generate, vn(r, {
            width: `16px`,
            height: `16px`,
            flexShrink: `0`
        });
        let i = document.createElement(`span`);
        return i.textContent = pn().button, vn(i, {
            color: cn.colors.white,
            fontFamily: cn.font.family,
            fontSize: cn.font.size.button,
            fontWeight: cn.font.weight,
            lineHeight: cn.font.lineHeight
        }), t.append(r, i), t.addEventListener(`click`, e => {
            e.stopPropagation(), n(`watermark_create_button_click`)
        }), t
    }

    function a() {
        let e = document.createElement(`img`);
        return e.src = un.watermarkLogo, vn(e, {
            width: `92px`,
            height: `auto`,
            margin: `0 8px`,
            flexShrink: `0`,
            display: `block`
        }), e
    }

    function o(e) {
        let t = pn(),
            n = document.createElement(`div`);
        n.textContent = t.prefix, yn(n);
        let r = a(),
            o = document.createElement(`div`);
        o.textContent = t.suffix, yn(o, `12px`), e.append(n, r, o, i(!0))
    }

    function s(e, t) {
        let n = document.createElement(`div`);
        return n.textContent = e, yn(n), t && vn(n, t), n
    }

    function c(e) {
        let {
            prefix: t,
            suffix: n
        } = pn(), [r, o] = n.startsWith(`.`) ? [`.`, n.slice(1).trim()] : [``, n], c = document.createElement(`div`);
        bn(c), c.style.marginBottom = `4px`, c.append(s(t), a(), ...r ? [s(r)] : []), e.append(c, s(o, {
            textAlign: `center`,
            marginBottom: `12px`
        }), i(!1))
    }

    function l() {
        let e = mn(),
            t = document.createElement(`div`);
        return t.id = `watermark`, vn(t, {
            zIndex: cn.zIndex,
            position: `fixed`,
            bottom: `24px`,
            left: `50%`,
            transform: `translateX(-50%)`,
            width: e ? `fit-content` : `calc(100% - 32px)`,
            maxWidth: e ? `none` : `100%`,
            backgroundColor: cn.colors.white,
            borderStyle: `solid`,
            borderWidth: `1px`,
            borderRadius: e ? `999px` : `36px`,
            borderColor: cn.colors.border,
            padding: e ? `12px 20px` : `16px`,
            boxShadow: cn.shadow,
            cursor: `pointer`
        }), bn(t, e ? `row` : `column`), t.appendChild(r()), e ? o(t) : c(t), t.addEventListener(`click`, e => {
            e.target.closest(`#generate-button, #close-button`) || n(`watermark_create_button_click`)
        }), t
    }

    function u(e) {
        let n = document.getElementById(`watermark`);
        !n && !e ? (document.body.appendChild(l()), t(), gn()) : e && n && n.remove()
    }
    void 0;
}
xn();
var M = e => typeof e == `string`,
    Sn = () => {
        let e, t, n = new Promise((n, r) => {
            e = n, t = r
        });
        return n.resolve = e, n.reject = t, n
    },
    Cn = e => e == null ? `` : `` + e,
    wn = (e, t, n) => {
        e.forEach(e => {
            t[e] && (n[e] = t[e])
        })
    },
    Tn = /###/g,
    En = e => e && e.indexOf(`###`) > -1 ? e.replace(Tn, `.`) : e,
    Dn = e => !e || M(e),
    On = (e, t, n) => {
        let r = M(t) ? t.split(`.`) : t,
            i = 0;
        for (; i < r.length - 1;) {
            if (Dn(e)) return {};
            let t = En(r[i]);
            !e[t] && n && (e[t] = new n), e = Object.prototype.hasOwnProperty.call(e, t) ? e[t] : {}, ++i
        }
        return Dn(e) ? {} : {
            obj: e,
            k: En(r[i])
        }
    },
    kn = (e, t, n) => {
        let {
            obj: r,
            k: i
        } = On(e, t, Object);
        if (r !== void 0 || t.length === 1) {
            r[i] = n;
            return
        }
        let a = t[t.length - 1],
            o = t.slice(0, t.length - 1),
            s = On(e, o, Object);
        for (; s.obj === void 0 && o.length;) a = `${o[o.length-1]}.${a}`, o = o.slice(0, o.length - 1), s = On(e, o, Object), s ?.obj && s.obj[`${s.k}.${a}`] !== void 0 && (s.obj = void 0);
        s.obj[`${s.k}.${a}`] = n
    },
    An = (e, t, n, r) => {
        let {
            obj: i,
            k: a
        } = On(e, t, Object);
        i[a] = i[a] || [], i[a].push(n)
    },
    jn = (e, t) => {
        let {
            obj: n,
            k: r
        } = On(e, t);
        if (n && Object.prototype.hasOwnProperty.call(n, r)) return n[r]
    },
    Mn = (e, t, n) => {
        let r = jn(e, n);
        return r === void 0 ? jn(t, n) : r
    },
    Nn = (e, t, n) => {
        for (let r in t) r !== `__proto__` && r !== `constructor` && (r in e ? M(e[r]) || e[r] instanceof String || M(t[r]) || t[r] instanceof String ? n && (e[r] = t[r]) : Nn(e[r], t[r], n) : e[r] = t[r]);
        return e
    },
    Pn = e => e.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, `\\$&`),
    Fn = {
        "&": `&amp;`,
        "<": `&lt;`,
        ">": `&gt;`,
        '"': `&quot;`,
        "'": `&#39;`,
        "/": `&#x2F;`
    },
    In = e => M(e) ? e.replace(/[&<>"'\/]/g, e => Fn[e]) : e,
    Ln = class {
        constructor(e) {
            this.capacity = e, this.regExpMap = new Map, this.regExpQueue = []
        }
        getRegExp(e) {
            let t = this.regExpMap.get(e);
            if (t !== void 0) return t;
            let n = new RegExp(e);
            return this.regExpQueue.length === this.capacity && this.regExpMap.delete(this.regExpQueue.shift()), this.regExpMap.set(e, n), this.regExpQueue.push(e), n
        }
    },
    Rn = [` `, `,`, `?`, `!`, `;`],
    zn = new Ln(20),
    Bn = (e, t, n) => {
        t ||= ``, n ||= ``;
        let r = Rn.filter(e => t.indexOf(e) < 0 && n.indexOf(e) < 0);
        if (r.length === 0) return !0;
        let i = zn.getRegExp(`(${r.map(e=>e===`?`?`\\?`:e).join(`|`)})`),
            a = !i.test(e);
        if (!a) {
            let t = e.indexOf(n);
            t > 0 && !i.test(e.substring(0, t)) && (a = !0)
        }
        return a
    },
    Vn = (e, t, n = `.`) => {
        if (!e) return;
        if (e[t]) return Object.prototype.hasOwnProperty.call(e, t) ? e[t] : void 0;
        let r = t.split(n),
            i = e;
        for (let e = 0; e < r.length;) {
            if (!i || typeof i != `object`) return;
            let t, a = ``;
            for (let o = e; o < r.length; ++o)
                if (o !== e && (a += n), a += r[o], t = i[a], t !== void 0) {
                    if ([`string`, `number`, `boolean`].indexOf(typeof t) > -1 && o < r.length - 1) continue;
                    e += o - e + 1;
                    break
                }
            i = t
        }
        return i
    },
    Hn = e => e ?.replace(`_`, `-`),
    Un = {
        type: `logger`,
        log(e) {
            this.output(`log`, e)
        },
        warn(e) {
            this.output(`warn`, e)
        },
        error(e) {
            this.output(`error`, e)
        },
        output(e, t) {
            console ?.[e] ?.apply ?.(console, t)
        }
    },
    Wn = new class e {
        constructor(e, t = {}) {
            this.init(e, t)
        }
        init(e, t = {}) {
            this.prefix = t.prefix || `i18next:`, this.logger = e || Un, this.options = t, this.debug = t.debug
        }
        log(...e) {
            return this.forward(e, `log`, ``, !0)
        }
        warn(...e) {
            return this.forward(e, `warn`, ``, !0)
        }
        error(...e) {
            return this.forward(e, `error`, ``)
        }
        deprecate(...e) {
            return this.forward(e, `warn`, `WARNING DEPRECATED: `, !0)
        }
        forward(e, t, n, r) {
            return r && !this.debug ? null : (M(e[0]) && (e[0] = `${n}${this.prefix} ${e[0]}`), this.logger[t](e))
        }
        create(t) {
            return new e(this.logger, {
                prefix: `${this.prefix}:${t}:`,
                ...this.options
            })
        }
        clone(t) {
            return t ||= this.options, t.prefix = t.prefix || this.prefix, new e(this.logger, t)
        }
    },
    Gn = class {
        constructor() {
            this.observers = {}
        }
        on(e, t) {
            return e.split(` `).forEach(e => {
                this.observers[e] || (this.observers[e] = new Map);
                let n = this.observers[e].get(t) || 0;
                this.observers[e].set(t, n + 1)
            }), this
        }
        off(e, t) {
            this.observers[e] && (t ? this.observers[e].delete(t) : delete this.observers[e])
        }
        emit(e, ...t) {
            this.observers[e] && Array.from(this.observers[e].entries()).forEach(([e, n]) => {
                for (let r = 0; r < n; r++) e(...t)
            }), this.observers[`*`] && Array.from(this.observers[`*`].entries()).forEach(([n, r]) => {
                for (let i = 0; i < r; i++) n.apply(n, [e, ...t])
            })
        }
    },
    Kn = class extends Gn {
        constructor(e, t = {
            ns: [`translation`],
            defaultNS: `translation`
        }) {
            super(), this.data = e || {}, this.options = t, this.options.keySeparator === void 0 && (this.options.keySeparator = `.`), this.options.ignoreJSONStructure === void 0 && (this.options.ignoreJSONStructure = !0)
        }
        addNamespaces(e) {
            this.options.ns.indexOf(e) < 0 && this.options.ns.push(e)
        }
        removeNamespaces(e) {
            let t = this.options.ns.indexOf(e);
            t > -1 && this.options.ns.splice(t, 1)
        }
        getResource(e, t, n, r = {}) {
            let i = r.keySeparator === void 0 ? this.options.keySeparator : r.keySeparator,
                a = r.ignoreJSONStructure === void 0 ? this.options.ignoreJSONStructure : r.ignoreJSONStructure,
                o;
            e.indexOf(`.`) > -1 ? o = e.split(`.`) : (o = [e, t], n && (Array.isArray(n) ? o.push(...n) : M(n) && i ? o.push(...n.split(i)) : o.push(n)));
            let s = jn(this.data, o);
            return !s && !t && !n && e.indexOf(`.`) > -1 && (e = o[0], t = o[1], n = o.slice(2).join(`.`)), s || !a || !M(n) ? s : Vn(this.data ?.[e] ?.[t], n, i)
        }
        addResource(e, t, n, r, i = {
            silent: !1
        }) {
            let a = i.keySeparator === void 0 ? this.options.keySeparator : i.keySeparator,
                o = [e, t];
            n && (o = o.concat(a ? n.split(a) : n)), e.indexOf(`.`) > -1 && (o = e.split(`.`), r = t, t = o[1]), this.addNamespaces(t), kn(this.data, o, r), i.silent || this.emit(`added`, e, t, n, r)
        }
        addResources(e, t, n, r = {
            silent: !1
        }) {
            for (let r in n)(M(n[r]) || Array.isArray(n[r])) && this.addResource(e, t, r, n[r], {
                silent: !0
            });
            r.silent || this.emit(`added`, e, t, n)
        }
        addResourceBundle(e, t, n, r, i, a = {
            silent: !1,
            skipCopy: !1
        }) {
            let o = [e, t];
            e.indexOf(`.`) > -1 && (o = e.split(`.`), r = n, n = t, t = o[1]), this.addNamespaces(t);
            let s = jn(this.data, o) || {};
            a.skipCopy || (n = JSON.parse(JSON.stringify(n))), r ? Nn(s, n, i) : s = { ...s,
                ...n
            }, kn(this.data, o, s), a.silent || this.emit(`added`, e, t, n)
        }
        removeResourceBundle(e, t) {
            this.hasResourceBundle(e, t) && delete this.data[e][t], this.removeNamespaces(t), this.emit(`removed`, e, t)
        }
        hasResourceBundle(e, t) {
            return this.getResource(e, t) !== void 0
        }
        getResourceBundle(e, t) {
            return t ||= this.options.defaultNS, this.getResource(e, t)
        }
        getDataByLanguage(e) {
            return this.data[e]
        }
        hasLanguageSomeTranslations(e) {
            let t = this.getDataByLanguage(e);
            return !!(t && Object.keys(t) || []).find(e => t[e] && Object.keys(t[e]).length > 0)
        }
        toJSON() {
            return this.data
        }
    },
    qn = {
        processors: {},
        addPostProcessor(e) {
            this.processors[e.name] = e
        },
        handle(e, t, n, r, i) {
            return e.forEach(e => {
                t = this.processors[e] ?.process(t, n, r, i) ?? t
            }), t
        }
    },
    Jn = Symbol(`i18next/PATH_KEY`);

function Yn() {
    let e = [],
        t = Object.create(null),
        n;
    return t.get = (r, i) => (n ?.revoke ?.(), i === Jn ? e : (e.push(i), n = Proxy.revocable(r, t), n.proxy)), Proxy.revocable(Object.create(null), t).proxy
}

function Xn(e, t) {
    let {
        [Jn]: n
    } = e(Yn());
    return n.join(t ?.keySeparator ?? `.`)
}
var Zn = {},
    Qn = e => !M(e) && typeof e != `boolean` && typeof e != `number`,
    $n = class e extends Gn {
        constructor(e, t = {}) {
            super(), wn([`resourceStore`, `languageUtils`, `pluralResolver`, `interpolator`, `backendConnector`, `i18nFormat`, `utils`], e, this), this.options = t, this.options.keySeparator === void 0 && (this.options.keySeparator = `.`), this.logger = Wn.create(`translator`)
        }
        changeLanguage(e) {
            e && (this.language = e)
        }
        exists(e, t = {
            interpolation: {}
        }) {
            let n = { ...t
            };
            return e != null && this.resolve(e, n) ?.res !== void 0
        }
        extractFromKey(e, t) {
            let n = t.nsSeparator === void 0 ? this.options.nsSeparator : t.nsSeparator;
            n === void 0 && (n = `:`);
            let r = t.keySeparator === void 0 ? this.options.keySeparator : t.keySeparator,
                i = t.ns || this.options.defaultNS || [],
                a = n && e.indexOf(n) > -1,
                o = !this.options.userDefinedKeySeparator && !t.keySeparator && !this.options.userDefinedNsSeparator && !t.nsSeparator && !Bn(e, n, r);
            if (a && !o) {
                let t = e.match(this.interpolator.nestingRegexp);
                if (t && t.length > 0) return {
                    key: e,
                    namespaces: M(i) ? [i] : i
                };
                let a = e.split(n);
                (n !== r || n === r && this.options.ns.indexOf(a[0]) > -1) && (i = a.shift()), e = a.join(r)
            }
            return {
                key: e,
                namespaces: M(i) ? [i] : i
            }
        }
        translate(t, n, r) {
            let i = typeof n == `object` ? { ...n
            } : n;
            if (typeof i != `object` && this.options.overloadTranslationOptionHandler && (i = this.options.overloadTranslationOptionHandler(arguments)), typeof options == `object` && (i = { ...i
                }), i ||= {}, t == null) return ``;
            typeof t == `function` && (t = Xn(t, i)), Array.isArray(t) || (t = [String(t)]);
            let a = i.returnDetails === void 0 ? this.options.returnDetails : i.returnDetails,
                o = i.keySeparator === void 0 ? this.options.keySeparator : i.keySeparator,
                {
                    key: s,
                    namespaces: c
                } = this.extractFromKey(t[t.length - 1], i),
                l = c[c.length - 1],
                u = i.nsSeparator === void 0 ? this.options.nsSeparator : i.nsSeparator;
            u === void 0 && (u = `:`);
            let d = i.lng || this.language,
                f = i.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
            if (d ?.toLowerCase() === `cimode`) return f ? a ? {
                res: `${l}${u}${s}`,
                usedKey: s,
                exactUsedKey: s,
                usedLng: d,
                usedNS: l,
                usedParams: this.getUsedParamsDetails(i)
            } : `${l}${u}${s}` : a ? {
                res: s,
                usedKey: s,
                exactUsedKey: s,
                usedLng: d,
                usedNS: l,
                usedParams: this.getUsedParamsDetails(i)
            } : s;
            let p = this.resolve(t, i),
                m = p ?.res,
                h = p ?.usedKey || s,
                g = p ?.exactUsedKey || s,
                _ = [`[object Number]`, `[object Function]`, `[object RegExp]`],
                v = i.joinArrays === void 0 ? this.options.joinArrays : i.joinArrays,
                y = !this.i18nFormat || this.i18nFormat.handleAsObject,
                b = i.count !== void 0 && !M(i.count),
                ee = e.hasDefaultValue(i),
                x = b ? this.pluralResolver.getSuffix(d, i.count, i) : ``,
                S = i.ordinal && b ? this.pluralResolver.getSuffix(d, i.count, {
                    ordinal: !1
                }) : ``,
                C = b && !i.ordinal && i.count === 0,
                w = C && i[`defaultValue${this.options.pluralSeparator}zero`] || i[`defaultValue${x}`] || i[`defaultValue${S}`] || i.defaultValue,
                T = m;
            y && !m && ee && (T = w);
            let te = Qn(T),
                ne = Object.prototype.toString.apply(T);
            if (y && T && te && _.indexOf(ne) < 0 && !(M(v) && Array.isArray(T))) {
                if (!i.returnObjects && !this.options.returnObjects) {
                    this.options.returnedObjectHandler || this.logger.warn(`accessing an object - but returnObjects options is not enabled!`);
                    let e = this.options.returnedObjectHandler ? this.options.returnedObjectHandler(h, T, { ...i,
                        ns: c
                    }) : `key '${s} (${this.language})' returned an object instead of string.`;
                    return a ? (p.res = e, p.usedParams = this.getUsedParamsDetails(i), p) : e
                }
                if (o) {
                    let e = Array.isArray(T),
                        t = e ? [] : {},
                        n = e ? g : h;
                    for (let e in T)
                        if (Object.prototype.hasOwnProperty.call(T, e)) {
                            let r = `${n}${o}${e}`;
                            t[e] = ee && !m ? this.translate(r, { ...i,
                                defaultValue: Qn(w) ? w[e] : void 0,
                                joinArrays: !1,
                                ns: c
                            }) : this.translate(r, { ...i,
                                joinArrays: !1,
                                ns: c
                            }), t[e] === r && (t[e] = T[e])
                        }
                    m = t
                }
            } else if (y && M(v) && Array.isArray(m)) m = m.join(v), m &&= this.extendTranslation(m, t, i, r);
            else {
                let e = !1,
                    n = !1;
                !this.isValidLookup(m) && ee && (e = !0, m = w), this.isValidLookup(m) || (n = !0, m = s);
                let a = (i.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey) && n ? void 0 : m,
                    c = ee && w !== m && this.options.updateMissing;
                if (n || e || c) {
                    if (this.logger.log(c ? `updateKey` : `missingKey`, d, l, s, c ? w : m), o) {
                        let e = this.resolve(s, { ...i,
                            keySeparator: !1
                        });
                        e && e.res && this.logger.warn(`Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.`)
                    }
                    let e = [],
                        t = this.languageUtils.getFallbackCodes(this.options.fallbackLng, i.lng || this.language);
                    if (this.options.saveMissingTo === `fallback` && t && t[0])
                        for (let n = 0; n < t.length; n++) e.push(t[n]);
                    else this.options.saveMissingTo === `all` ? e = this.languageUtils.toResolveHierarchy(i.lng || this.language) : e.push(i.lng || this.language);
                    let n = (e, t, n) => {
                        let r = ee && n !== m ? n : a;
                        this.options.missingKeyHandler ? this.options.missingKeyHandler(e, l, t, r, c, i) : this.backendConnector ?.saveMissing && this.backendConnector.saveMissing(e, l, t, r, c, i), this.emit(`missingKey`, e, l, t, m)
                    };
                    this.options.saveMissing && (this.options.saveMissingPlurals && b ? e.forEach(e => {
                        let t = this.pluralResolver.getSuffixes(e, i);
                        C && i[`defaultValue${this.options.pluralSeparator}zero`] && t.indexOf(`${this.options.pluralSeparator}zero`) < 0 && t.push(`${this.options.pluralSeparator}zero`), t.forEach(t => {
                            n([e], s + t, i[`defaultValue${t}`] || w)
                        })
                    }) : n(e, s, w))
                }
                m = this.extendTranslation(m, t, i, p, r), n && m === s && this.options.appendNamespaceToMissingKey && (m = `${l}${u}${s}`), (n || e) && this.options.parseMissingKeyHandler && (m = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${l}${u}${s}` : s, e ? m : void 0, i))
            }
            return a ? (p.res = m, p.usedParams = this.getUsedParamsDetails(i), p) : m
        }
        extendTranslation(e, t, n, r, i) {
            if (this.i18nFormat ?.parse) e = this.i18nFormat.parse(e, { ...this.options.interpolation.defaultVariables,
                ...n
            }, n.lng || this.language || r.usedLng, r.usedNS, r.usedKey, {
                resolved: r
            });
            else if (!n.skipInterpolation) {
                n.interpolation && this.interpolator.init({ ...n,
                    interpolation: { ...this.options.interpolation,
                        ...n.interpolation
                    }
                });
                let a = M(e) && (n ?.interpolation ?.skipOnVariables === void 0 ? this.options.interpolation.skipOnVariables : n.interpolation.skipOnVariables),
                    o;
                if (a) {
                    let t = e.match(this.interpolator.nestingRegexp);
                    o = t && t.length
                }
                let s = n.replace && !M(n.replace) ? n.replace : n;
                if (this.options.interpolation.defaultVariables && (s = { ...this.options.interpolation.defaultVariables,
                        ...s
                    }), e = this.interpolator.interpolate(e, s, n.lng || this.language || r.usedLng, n), a) {
                    let t = e.match(this.interpolator.nestingRegexp),
                        r = t && t.length;
                    o < r && (n.nest = !1)
                }!n.lng && r && r.res && (n.lng = this.language || r.usedLng), n.nest !== !1 && (e = this.interpolator.nest(e, (...e) => i ?.[0] === e[0] && !n.context ? (this.logger.warn(`It seems you are nesting recursively key: ${e[0]} in key: ${t[0]}`), null) : this.translate(...e, t), n)), n.interpolation && this.interpolator.reset()
            }
            let a = n.postProcess || this.options.postProcess,
                o = M(a) ? [a] : a;
            return e != null && o ?.length && n.applyPostProcessor !== !1 && (e = qn.handle(o, e, t, this.options && this.options.postProcessPassResolved ? {
                i18nResolved: { ...r,
                    usedParams: this.getUsedParamsDetails(n)
                },
                ...n
            } : n, this)), e
        }
        resolve(e, t = {}) {
            let n, r, i, a, o;
            return M(e) && (e = [e]), e.forEach(e => {
                if (this.isValidLookup(n)) return;
                let s = this.extractFromKey(e, t),
                    c = s.key;
                r = c;
                let l = s.namespaces;
                this.options.fallbackNS && (l = l.concat(this.options.fallbackNS));
                let u = t.count !== void 0 && !M(t.count),
                    d = u && !t.ordinal && t.count === 0,
                    f = t.context !== void 0 && (M(t.context) || typeof t.context == `number`) && t.context !== ``,
                    p = t.lngs ? t.lngs : this.languageUtils.toResolveHierarchy(t.lng || this.language, t.fallbackLng);
                l.forEach(e => {
                    this.isValidLookup(n) || (o = e, !Zn[`${p[0]}-${e}`] && this.utils ?.hasLoadedNamespace && !this.utils ?.hasLoadedNamespace(o) && (Zn[`${p[0]}-${e}`] = !0, this.logger.warn(`key "${r}" for languages "${p.join(`, `)}" won't get resolved as namespace "${o}" was not yet loaded`, `This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!`)), p.forEach(r => {
                        if (this.isValidLookup(n)) return;
                        a = r;
                        let o = [c];
                        if (this.i18nFormat ?.addLookupKeys) this.i18nFormat.addLookupKeys(o, c, r, e, t);
                        else {
                            let e;
                            u && (e = this.pluralResolver.getSuffix(r, t.count, t));
                            let n = `${this.options.pluralSeparator}zero`,
                                i = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
                            if (u && (t.ordinal && e.indexOf(i) === 0 && o.push(c + e.replace(i, this.options.pluralSeparator)), o.push(c + e), d && o.push(c + n)), f) {
                                let r = `${c}${this.options.contextSeparator||`_`}${t.context}`;
                                o.push(r), u && (t.ordinal && e.indexOf(i) === 0 && o.push(r + e.replace(i, this.options.pluralSeparator)), o.push(r + e), d && o.push(r + n))
                            }
                        }
                        let s;
                        for (; s = o.pop();) this.isValidLookup(n) || (i = s, n = this.getResource(r, e, s, t))
                    }))
                })
            }), {
                res: n,
                usedKey: r,
                exactUsedKey: i,
                usedLng: a,
                usedNS: o
            }
        }
        isValidLookup(e) {
            return e !== void 0 && !(!this.options.returnNull && e === null) && !(!this.options.returnEmptyString && e === ``)
        }
        getResource(e, t, n, r = {}) {
            return this.i18nFormat ?.getResource ? this.i18nFormat.getResource(e, t, n, r) : this.resourceStore.getResource(e, t, n, r)
        }
        getUsedParamsDetails(e = {}) {
            let t = [`defaultValue`, `ordinal`, `context`, `replace`, `lng`, `lngs`, `fallbackLng`, `ns`, `keySeparator`, `nsSeparator`, `returnObjects`, `returnDetails`, `joinArrays`, `postProcess`, `interpolation`],
                n = e.replace && !M(e.replace),
                r = n ? e.replace : e;
            if (n && e.count !== void 0 && (r.count = e.count), this.options.interpolation.defaultVariables && (r = { ...this.options.interpolation.defaultVariables,
                    ...r
                }), !n) {
                r = { ...r
                };
                for (let e of t) delete r[e]
            }
            return r
        }
        static hasDefaultValue(e) {
            for (let t in e)
                if (Object.prototype.hasOwnProperty.call(e, t) && t.substring(0, 12) === `defaultValue` && e[t] !== void 0) return !0;
            return !1
        }
    },
    er = class {
        constructor(e) {
            this.options = e, this.supportedLngs = this.options.supportedLngs || !1, this.logger = Wn.create(`languageUtils`)
        }
        getScriptPartFromCode(e) {
            if (e = Hn(e), !e || e.indexOf(`-`) < 0) return null;
            let t = e.split(`-`);
            return t.length === 2 || (t.pop(), t[t.length - 1].toLowerCase() === `x`) ? null : this.formatLanguageCode(t.join(`-`))
        }
        getLanguagePartFromCode(e) {
            if (e = Hn(e), !e || e.indexOf(`-`) < 0) return e;
            let t = e.split(`-`);
            return this.formatLanguageCode(t[0])
        }
        formatLanguageCode(e) {
            if (M(e) && e.indexOf(`-`) > -1) {
                let t;
                try {
                    t = Intl.getCanonicalLocales(e)[0]
                } catch {}
                return t && this.options.lowerCaseLng && (t = t.toLowerCase()), t || (this.options.lowerCaseLng ? e.toLowerCase() : e)
            }
            return this.options.cleanCode || this.options.lowerCaseLng ? e.toLowerCase() : e
        }
        isSupportedCode(e) {
            return (this.options.load === `languageOnly` || this.options.nonExplicitSupportedLngs) && (e = this.getLanguagePartFromCode(e)), !this.supportedLngs || !this.supportedLngs.length || this.supportedLngs.indexOf(e) > -1
        }
        getBestMatchFromCodes(e) {
            if (!e) return null;
            let t;
            return e.forEach(e => {
                if (t) return;
                let n = this.formatLanguageCode(e);
                (!this.options.supportedLngs || this.isSupportedCode(n)) && (t = n)
            }), !t && this.options.supportedLngs && e.forEach(e => {
                if (t) return;
                let n = this.getScriptPartFromCode(e);
                if (this.isSupportedCode(n)) return t = n;
                let r = this.getLanguagePartFromCode(e);
                if (this.isSupportedCode(r)) return t = r;
                t = this.options.supportedLngs.find(e => {
                    if (e === r || !(e.indexOf(`-`) < 0 && r.indexOf(`-`) < 0) && (e.indexOf(`-`) > 0 && r.indexOf(`-`) < 0 && e.substring(0, e.indexOf(`-`)) === r || e.indexOf(r) === 0 && r.length > 1)) return e
                })
            }), t ||= this.getFallbackCodes(this.options.fallbackLng)[0], t
        }
        getFallbackCodes(e, t) {
            if (!e) return [];
            if (typeof e == `function` && (e = e(t)), M(e) && (e = [e]), Array.isArray(e)) return e;
            if (!t) return e.default || [];
            let n = e[t];
            return n ||= e[this.getScriptPartFromCode(t)], n ||= e[this.formatLanguageCode(t)], n ||= e[this.getLanguagePartFromCode(t)], n ||= e.default, n || []
        }
        toResolveHierarchy(e, t) {
            let n = this.getFallbackCodes((t === !1 ? [] : t) || this.options.fallbackLng || [], e),
                r = [],
                i = e => {
                    e && (this.isSupportedCode(e) ? r.push(e) : this.logger.warn(`rejecting language code not found in supportedLngs: ${e}`))
                };
            return M(e) && (e.indexOf(`-`) > -1 || e.indexOf(`_`) > -1) ? (this.options.load !== `languageOnly` && i(this.formatLanguageCode(e)), this.options.load !== `languageOnly` && this.options.load !== `currentOnly` && i(this.getScriptPartFromCode(e)), this.options.load !== `currentOnly` && i(this.getLanguagePartFromCode(e))) : M(e) && i(this.formatLanguageCode(e)), n.forEach(e => {
                r.indexOf(e) < 0 && i(this.formatLanguageCode(e))
            }), r
        }
    },
    tr = {
        zero: 0,
        one: 1,
        two: 2,
        few: 3,
        many: 4,
        other: 5
    },
    nr = {
        select: e => e === 1 ? `one` : `other`,
        resolvedOptions: () => ({
            pluralCategories: [`one`, `other`]
        })
    },
    rr = class {
        constructor(e, t = {}) {
            this.languageUtils = e, this.options = t, this.logger = Wn.create(`pluralResolver`), this.pluralRulesCache = {}
        }
        addRule(e, t) {
            this.rules[e] = t
        }
        clearCache() {
            this.pluralRulesCache = {}
        }
        getRule(e, t = {}) {
            let n = Hn(e === `dev` ? `en` : e),
                r = t.ordinal ? `ordinal` : `cardinal`,
                i = JSON.stringify({
                    cleanedCode: n,
                    type: r
                });
            if (i in this.pluralRulesCache) return this.pluralRulesCache[i];
            let a;
            try {
                a = new Intl.PluralRules(n, {
                    type: r
                })
            } catch {
                if (!Intl) return this.logger.error(`No Intl support, please use an Intl polyfill!`), nr;
                if (!e.match(/-|_/)) return nr;
                let n = this.languageUtils.getLanguagePartFromCode(e);
                a = this.getRule(n, t)
            }
            return this.pluralRulesCache[i] = a, a
        }
        needsPlural(e, t = {}) {
            let n = this.getRule(e, t);
            return n ||= this.getRule(`dev`, t), n ?.resolvedOptions().pluralCategories.length > 1
        }
        getPluralFormsOfKey(e, t, n = {}) {
            return this.getSuffixes(e, n).map(e => `${t}${e}`)
        }
        getSuffixes(e, t = {}) {
            let n = this.getRule(e, t);
            return n ||= this.getRule(`dev`, t), n ? n.resolvedOptions().pluralCategories.sort((e, t) => tr[e] - tr[t]).map(e => `${this.options.prepend}${t.ordinal?`ordinal${this.options.prepend}`:``}${e}`) : []
        }
        getSuffix(e, t, n = {}) {
            let r = this.getRule(e, n);
            return r ? `${this.options.prepend}${n.ordinal?`ordinal${this.options.prepend}`:``}${r.select(t)}` : (this.logger.warn(`no plural rule found for: ${e}`), this.getSuffix(`dev`, t, n))
        }
    },
    ir = (e, t, n, r = `.`, i = !0) => {
        let a = Mn(e, t, n);
        return !a && i && M(n) && (a = Vn(e, n, r), a === void 0 && (a = Vn(t, n, r))), a
    },
    ar = e => e.replace(/\$/g, `$$$$`),
    or = class {
        constructor(e = {}) {
            this.logger = Wn.create(`interpolator`), this.options = e, this.format = e ?.interpolation ?.format || (e => e), this.init(e)
        }
        init(e = {}) {
            e.interpolation ||= {
                escapeValue: !0
            };
            let {
                escape: t,
                escapeValue: n,
                useRawValueToEscape: r,
                prefix: i,
                prefixEscaped: a,
                suffix: o,
                suffixEscaped: s,
                formatSeparator: c,
                unescapeSuffix: l,
                unescapePrefix: u,
                nestingPrefix: d,
                nestingPrefixEscaped: f,
                nestingSuffix: p,
                nestingSuffixEscaped: m,
                nestingOptionsSeparator: h,
                maxReplaces: g,
                alwaysFormat: _
            } = e.interpolation;
            this.escape = t === void 0 ? In : t, this.escapeValue = n === void 0 || n, this.useRawValueToEscape = r !== void 0 && r, this.prefix = i ? Pn(i) : a || `{{`, this.suffix = o ? Pn(o) : s || `}}`, this.formatSeparator = c || `,`, this.unescapePrefix = l ? `` : u || `-`, this.unescapeSuffix = this.unescapePrefix ? `` : l || ``, this.nestingPrefix = d ? Pn(d) : f || Pn(`$t(`), this.nestingSuffix = p ? Pn(p) : m || Pn(`)`), this.nestingOptionsSeparator = h || `,`, this.maxReplaces = g || 1e3, this.alwaysFormat = _ !== void 0 && _, this.resetRegExp()
        }
        reset() {
            this.options && this.init(this.options)
        }
        resetRegExp() {
            let e = (e, t) => e ?.source === t ? (e.lastIndex = 0, e) : new RegExp(t, `g`);
            this.regexp = e(this.regexp, `${this.prefix}(.+?)${this.suffix}`), this.regexpUnescape = e(this.regexpUnescape, `${this.prefix}${this.unescapePrefix}(.+?)${this.unescapeSuffix}${this.suffix}`), this.nestingRegexp = e(this.nestingRegexp, `${this.nestingPrefix}((?:[^()"']+|"[^"]*"|'[^']*'|\\((?:[^()]|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`)
        }
        interpolate(e, t, n, r) {
            let i, a, o, s = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {},
                c = e => {
                    if (e.indexOf(this.formatSeparator) < 0) {
                        let i = ir(t, s, e, this.options.keySeparator, this.options.ignoreJSONStructure);
                        return this.alwaysFormat ? this.format(i, void 0, n, { ...r,
                            ...t,
                            interpolationkey: e
                        }) : i
                    }
                    let i = e.split(this.formatSeparator),
                        a = i.shift().trim(),
                        o = i.join(this.formatSeparator).trim();
                    return this.format(ir(t, s, a, this.options.keySeparator, this.options.ignoreJSONStructure), o, n, { ...r,
                        ...t,
                        interpolationkey: a
                    })
                };
            this.resetRegExp();
            let l = r ?.missingInterpolationHandler || this.options.missingInterpolationHandler,
                u = r ?.interpolation ?.skipOnVariables === void 0 ? this.options.interpolation.skipOnVariables : r.interpolation.skipOnVariables;
            return [{
                regex: this.regexpUnescape,
                safeValue: e => ar(e)
            }, {
                regex: this.regexp,
                safeValue: e => this.escapeValue ? ar(this.escape(e)) : ar(e)
            }].forEach(t => {
                for (o = 0; i = t.regex.exec(e);) {
                    let n = i[1].trim();
                    if (a = c(n), a === void 0) {
                        if (typeof l == `function`) {
                            let t = l(e, i, r);
                            a = M(t) ? t : ``
                        } else if (r && Object.prototype.hasOwnProperty.call(r, n)) a = ``;
                        else if (u) {
                            a = i[0];
                            continue
                        } else this.logger.warn(`missed to pass in variable ${n} for interpolating ${e}`), a = ``
                    } else !M(a) && !this.useRawValueToEscape && (a = Cn(a));
                    let s = t.safeValue(a);
                    if (e = e.replace(i[0], s), u ? (t.regex.lastIndex += a.length, t.regex.lastIndex -= i[0].length) : t.regex.lastIndex = 0, o++, o >= this.maxReplaces) break
                }
            }), e
        }
        nest(e, t, n = {}) {
            let r, i, a, o = (e, t) => {
                let n = this.nestingOptionsSeparator;
                if (e.indexOf(n) < 0) return e;
                let r = e.split(RegExp(`${n}[ ]*{`)),
                    i = `{${r[1]}`;
                e = r[0], i = this.interpolate(i, a);
                let o = i.match(/'/g),
                    s = i.match(/"/g);
                ((o ?.length ?? 0) % 2 == 0 && !s || s.length % 2 != 0) && (i = i.replace(/'/g, `"`));
                try {
                    a = JSON.parse(i), t && (a = { ...t,
                        ...a
                    })
                } catch (t) {
                    return this.logger.warn(`failed parsing options string in nesting for key ${e}`, t), `${e}${n}${i}`
                }
                return a.defaultValue && a.defaultValue.indexOf(this.prefix) > -1 && delete a.defaultValue, e
            };
            for (; r = this.nestingRegexp.exec(e);) {
                let s = [];
                a = { ...n
                }, a = a.replace && !M(a.replace) ? a.replace : a, a.applyPostProcessor = !1, delete a.defaultValue;
                let c = /{.*}/.test(r[1]) ? r[1].lastIndexOf(`}`) + 1 : r[1].indexOf(this.formatSeparator);
                if (c !== -1 && (s = r[1].slice(c).split(this.formatSeparator).map(e => e.trim()).filter(Boolean), r[1] = r[1].slice(0, c)), i = t(o.call(this, r[1].trim(), a), a), i && r[0] === e && !M(i)) return i;
                M(i) || (i = Cn(i)), i ||= (this.logger.warn(`missed to resolve ${r[1]} for nesting ${e}`), ``), s.length && (i = s.reduce((e, t) => this.format(e, t, n.lng, { ...n,
                    interpolationkey: r[1].trim()
                }), i.trim())), e = e.replace(r[0], i), this.regexp.lastIndex = 0
            }
            return e
        }
    },
    sr = e => {
        let t = e.toLowerCase().trim(),
            n = {};
        if (e.indexOf(`(`) > -1) {
            let r = e.split(`(`);
            t = r[0].toLowerCase().trim();
            let i = r[1].substring(0, r[1].length - 1);
            t === `currency` && i.indexOf(`:`) < 0 ? n.currency ||= i.trim() : t === `relativetime` && i.indexOf(`:`) < 0 ? n.range ||= i.trim() : i.split(`;`).forEach(e => {
                if (e) {
                    let [t, ...r] = e.split(`:`), i = r.join(`:`).trim().replace(/^'+|'+$/g, ``), a = t.trim();
                    n[a] || (n[a] = i), i === `false` && (n[a] = !1), i === `true` && (n[a] = !0), isNaN(i) || (n[a] = parseInt(i, 10))
                }
            })
        }
        return {
            formatName: t,
            formatOptions: n
        }
    },
    cr = e => {
        let t = {};
        return (n, r, i) => {
            let a = i;
            i && i.interpolationkey && i.formatParams && i.formatParams[i.interpolationkey] && i[i.interpolationkey] && (a = { ...a,
                [i.interpolationkey]: void 0
            });
            let o = r + JSON.stringify(a),
                s = t[o];
            return s || (s = e(Hn(r), i), t[o] = s), s(n)
        }
    },
    lr = e => (t, n, r) => e(Hn(n), r)(t),
    ur = class {
        constructor(e = {}) {
            this.logger = Wn.create(`formatter`), this.options = e, this.init(e)
        }
        init(e, t = {
            interpolation: {}
        }) {
            this.formatSeparator = t.interpolation.formatSeparator || `,`;
            let n = t.cacheInBuiltFormats ? cr : lr;
            this.formats = {
                number: n((e, t) => {
                    let n = new Intl.NumberFormat(e, { ...t
                    });
                    return e => n.format(e)
                }),
                currency: n((e, t) => {
                    let n = new Intl.NumberFormat(e, { ...t,
                        style: `currency`
                    });
                    return e => n.format(e)
                }),
                datetime: n((e, t) => {
                    let n = new Intl.DateTimeFormat(e, { ...t
                    });
                    return e => n.format(e)
                }),
                relativetime: n((e, t) => {
                    let n = new Intl.RelativeTimeFormat(e, { ...t
                    });
                    return e => n.format(e, t.range || `day`)
                }),
                list: n((e, t) => {
                    let n = new Intl.ListFormat(e, { ...t
                    });
                    return e => n.format(e)
                })
            }
        }
        add(e, t) {
            this.formats[e.toLowerCase().trim()] = t
        }
        addCached(e, t) {
            this.formats[e.toLowerCase().trim()] = cr(t)
        }
        format(e, t, n, r = {}) {
            let i = t.split(this.formatSeparator);
            if (i.length > 1 && i[0].indexOf(`(`) > 1 && i[0].indexOf(`)`) < 0 && i.find(e => e.indexOf(`)`) > -1)) {
                let e = i.findIndex(e => e.indexOf(`)`) > -1);
                i[0] = [i[0], ...i.splice(1, e)].join(this.formatSeparator)
            }
            return i.reduce((e, t) => {
                let {
                    formatName: i,
                    formatOptions: a
                } = sr(t);
                if (this.formats[i]) {
                    let t = e;
                    try {
                        let o = r ?.formatParams ?.[r.interpolationkey] || {},
                            s = o.locale || o.lng || r.locale || r.lng || n;
                        t = this.formats[i](e, s, { ...a,
                            ...r,
                            ...o
                        })
                    } catch (e) {
                        this.logger.warn(e)
                    }
                    return t
                }
                return this.logger.warn(`there was no format function for ${i}`), e
            }, e)
        }
    },
    dr = (e, t) => {
        e.pending[t] !== void 0 && (delete e.pending[t], e.pendingCount--)
    },
    fr = class extends Gn {
        constructor(e, t, n, r = {}) {
            super(), this.backend = e, this.store = t, this.services = n, this.languageUtils = n.languageUtils, this.options = r, this.logger = Wn.create(`backendConnector`), this.waitingReads = [], this.maxParallelReads = r.maxParallelReads || 10, this.readingCalls = 0, this.maxRetries = r.maxRetries >= 0 ? r.maxRetries : 5, this.retryTimeout = r.retryTimeout >= 1 ? r.retryTimeout : 350, this.state = {}, this.queue = [], this.backend ?.init ?.(n, r.backend, r)
        }
        queueLoad(e, t, n, r) {
            let i = {},
                a = {},
                o = {},
                s = {};
            return e.forEach(e => {
                let r = !0;
                t.forEach(t => {
                    let o = `${e}|${t}`;
                    !n.reload && this.store.hasResourceBundle(e, t) ? this.state[o] = 2 : this.state[o] < 0 || (this.state[o] === 1 ? a[o] === void 0 && (a[o] = !0) : (this.state[o] = 1, r = !1, a[o] === void 0 && (a[o] = !0), i[o] === void 0 && (i[o] = !0), s[t] === void 0 && (s[t] = !0)))
                }), r || (o[e] = !0)
            }), (Object.keys(i).length || Object.keys(a).length) && this.queue.push({
                pending: a,
                pendingCount: Object.keys(a).length,
                loaded: {},
                errors: [],
                callback: r
            }), {
                toLoad: Object.keys(i),
                pending: Object.keys(a),
                toLoadLanguages: Object.keys(o),
                toLoadNamespaces: Object.keys(s)
            }
        }
        loaded(e, t, n) {
            let r = e.split(`|`),
                i = r[0],
                a = r[1];
            t && this.emit(`failedLoading`, i, a, t), !t && n && this.store.addResourceBundle(i, a, n, void 0, void 0, {
                skipCopy: !0
            }), this.state[e] = t ? -1 : 2, t && n && (this.state[e] = 0);
            let o = {};
            this.queue.forEach(n => {
                An(n.loaded, [i], a), dr(n, e), t && n.errors.push(t), n.pendingCount === 0 && !n.done && (Object.keys(n.loaded).forEach(e => {
                    o[e] || (o[e] = {});
                    let t = n.loaded[e];
                    t.length && t.forEach(t => {
                        o[e][t] === void 0 && (o[e][t] = !0)
                    })
                }), n.done = !0, n.errors.length ? n.callback(n.errors) : n.callback())
            }), this.emit(`loaded`, o), this.queue = this.queue.filter(e => !e.done)
        }
        read(e, t, n, r = 0, i = this.retryTimeout, a) {
            if (!e.length) return a(null, {});
            if (this.readingCalls >= this.maxParallelReads) {
                this.waitingReads.push({
                    lng: e,
                    ns: t,
                    fcName: n,
                    tried: r,
                    wait: i,
                    callback: a
                });
                return
            }
            this.readingCalls++;
            let o = (o, s) => {
                    if (this.readingCalls--, this.waitingReads.length > 0) {
                        let e = this.waitingReads.shift();
                        this.read(e.lng, e.ns, e.fcName, e.tried, e.wait, e.callback)
                    }
                    o && s && r < this.maxRetries ? setTimeout(() => {
                        this.read.call(this, e, t, n, r + 1, i * 2, a)
                    }, i) : a(o, s)
                },
                s = this.backend[n].bind(this.backend);
            if (s.length === 2) try {
                let n = s(e, t);
                n && typeof n.then == `function` ? n.then(e => o(null, e)).catch(o) : o(null, n)
            } catch (e) {
                o(e)
            } else return s(e, t, o)
        }
        prepareLoading(e, t, n = {}, r) {
            if (!this.backend) return this.logger.warn(`No backend was added via i18next.use. Will not load resources.`), r && r();
            M(e) && (e = this.languageUtils.toResolveHierarchy(e)), M(t) && (t = [t]);
            let i = this.queueLoad(e, t, n, r);
            if (!i.toLoad.length) return i.pending.length || r(), null;
            i.toLoad.forEach(e => {
                this.loadOne(e)
            })
        }
        load(e, t, n) {
            this.prepareLoading(e, t, {}, n)
        }
        reload(e, t, n) {
            this.prepareLoading(e, t, {
                reload: !0
            }, n)
        }
        loadOne(e, t = ``) {
            let n = e.split(`|`),
                r = n[0],
                i = n[1];
            this.read(r, i, `read`, void 0, void 0, (n, a) => {
                n && this.logger.warn(`${t}loading namespace ${i} for language ${r} failed`, n), !n && a && this.logger.log(`${t}loaded namespace ${i} for language ${r}`, a), this.loaded(e, n, a)
            })
        }
        saveMissing(e, t, n, r, i, a = {}, o = () => {}) {
            if (this.services ?.utils ?.hasLoadedNamespace && !this.services ?.utils ?.hasLoadedNamespace(t)) this.logger.warn(`did not save key "${n}" as the namespace "${t}" was not yet loaded`, `This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!`);
            else if (n != null && n !== ``) {
                if (this.backend ?.create) {
                    let s = { ...a,
                            isUpdate: i
                        },
                        c = this.backend.create.bind(this.backend);
                    if (c.length < 6) try {
                        let i;
                        i = c.length === 5 ? c(e, t, n, r, s) : c(e, t, n, r), i && typeof i.then == `function` ? i.then(e => o(null, e)).catch(o) : o(null, i)
                    } catch (e) {
                        o(e)
                    } else c(e, t, n, r, o, s)
                }
                e && e[0] && this.store.addResource(e[0], t, n, r)
            }
        }
    },
    pr = () => ({
        debug: !1,
        initAsync: !0,
        ns: [`translation`],
        defaultNS: [`translation`],
        fallbackLng: [`dev`],
        fallbackNS: !1,
        supportedLngs: !1,
        nonExplicitSupportedLngs: !1,
        load: `all`,
        preload: !1,
        simplifyPluralSuffix: !0,
        keySeparator: `.`,
        nsSeparator: `:`,
        pluralSeparator: `_`,
        contextSeparator: `_`,
        partialBundledLanguages: !1,
        saveMissing: !1,
        updateMissing: !1,
        saveMissingTo: `fallback`,
        saveMissingPlurals: !0,
        missingKeyHandler: !1,
        missingInterpolationHandler: !1,
        postProcess: !1,
        postProcessPassResolved: !1,
        returnNull: !1,
        returnEmptyString: !0,
        returnObjects: !1,
        joinArrays: !1,
        returnedObjectHandler: !1,
        parseMissingKeyHandler: !1,
        appendNamespaceToMissingKey: !1,
        appendNamespaceToCIMode: !1,
        overloadTranslationOptionHandler: e => {
            let t = {};
            if (typeof e[1] == `object` && (t = e[1]), M(e[1]) && (t.defaultValue = e[1]), M(e[2]) && (t.tDescription = e[2]), typeof e[2] == `object` || typeof e[3] == `object`) {
                let n = e[3] || e[2];
                Object.keys(n).forEach(e => {
                    t[e] = n[e]
                })
            }
            return t
        },
        interpolation: {
            escapeValue: !0,
            format: e => e,
            prefix: `{{`,
            suffix: `}}`,
            formatSeparator: `,`,
            unescapePrefix: `-`,
            nestingPrefix: `$t(`,
            nestingSuffix: `)`,
            nestingOptionsSeparator: `,`,
            maxReplaces: 1e3,
            skipOnVariables: !0
        },
        cacheInBuiltFormats: !0
    }),
    mr = e => (M(e.ns) && (e.ns = [e.ns]), M(e.fallbackLng) && (e.fallbackLng = [e.fallbackLng]), M(e.fallbackNS) && (e.fallbackNS = [e.fallbackNS]), e.supportedLngs ?.indexOf ?.(`cimode`) < 0 && (e.supportedLngs = e.supportedLngs.concat([`cimode`])), typeof e.initImmediate == `boolean` && (e.initAsync = e.initImmediate), e),
    hr = () => {},
    gr = e => {
        Object.getOwnPropertyNames(Object.getPrototypeOf(e)).forEach(t => {
            typeof e[t] == `function` && (e[t] = e[t].bind(e))
        })
    },
    _r = class e extends Gn {
        constructor(e = {}, t) {
            if (super(), this.options = mr(e), this.services = {}, this.logger = Wn, this.modules = {
                    external: []
                }, gr(this), t && !this.isInitialized && !e.isClone) {
                if (!this.options.initAsync) return this.init(e, t), this;
                setTimeout(() => {
                    this.init(e, t)
                }, 0)
            }
        }
        init(e = {}, t) {
            this.isInitializing = !0, typeof e == `function` && (t = e, e = {}), e.defaultNS == null && e.ns && (M(e.ns) ? e.defaultNS = e.ns : e.ns.indexOf(`translation`) < 0 && (e.defaultNS = e.ns[0]));
            let n = pr();
            this.options = { ...n,
                ...this.options,
                ...mr(e)
            }, this.options.interpolation = { ...n.interpolation,
                ...this.options.interpolation
            }, e.keySeparator !== void 0 && (this.options.userDefinedKeySeparator = e.keySeparator), e.nsSeparator !== void 0 && (this.options.userDefinedNsSeparator = e.nsSeparator);
            let r = e => e ? typeof e == `function` ? new e : e : null;
            if (!this.options.isClone) {
                this.modules.logger ? Wn.init(r(this.modules.logger), this.options) : Wn.init(null, this.options);
                let e;
                e = this.modules.formatter ? this.modules.formatter : ur;
                let t = new er(this.options);
                this.store = new Kn(this.options.resources, this.options);
                let i = this.services;
                i.logger = Wn, i.resourceStore = this.store, i.languageUtils = t, i.pluralResolver = new rr(t, {
                    prepend: this.options.pluralSeparator,
                    simplifyPluralSuffix: this.options.simplifyPluralSuffix
                }), this.options.interpolation.format && this.options.interpolation.format !== n.interpolation.format && this.logger.deprecate(`init: you are still using the legacy format function, please use the new approach: https://www.i18next.com/translation-function/formatting`), e && (!this.options.interpolation.format || this.options.interpolation.format === n.interpolation.format) && (i.formatter = r(e), i.formatter.init && i.formatter.init(i, this.options), this.options.interpolation.format = i.formatter.format.bind(i.formatter)), i.interpolator = new or(this.options), i.utils = {
                    hasLoadedNamespace: this.hasLoadedNamespace.bind(this)
                }, i.backendConnector = new fr(r(this.modules.backend), i.resourceStore, i, this.options), i.backendConnector.on(`*`, (e, ...t) => {
                    this.emit(e, ...t)
                }), this.modules.languageDetector && (i.languageDetector = r(this.modules.languageDetector), i.languageDetector.init && i.languageDetector.init(i, this.options.detection, this.options)), this.modules.i18nFormat && (i.i18nFormat = r(this.modules.i18nFormat), i.i18nFormat.init && i.i18nFormat.init(this)), this.translator = new $n(this.services, this.options), this.translator.on(`*`, (e, ...t) => {
                    this.emit(e, ...t)
                }), this.modules.external.forEach(e => {
                    e.init && e.init(this)
                })
            }
            if (this.format = this.options.interpolation.format, t ||= hr, this.options.fallbackLng && !this.services.languageDetector && !this.options.lng) {
                let e = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
                e.length > 0 && e[0] !== `dev` && (this.options.lng = e[0])
            }!this.services.languageDetector && !this.options.lng && this.logger.warn(`init: no languageDetector is used and no lng is defined`), [`getResource`, `hasResourceBundle`, `getResourceBundle`, `getDataByLanguage`].forEach(e => {
                this[e] = (...t) => this.store[e](...t)
            }), [`addResource`, `addResources`, `addResourceBundle`, `removeResourceBundle`].forEach(e => {
                this[e] = (...t) => (this.store[e](...t), this)
            });
            let i = Sn(),
                a = () => {
                    let e = (e, n) => {
                        this.isInitializing = !1, this.isInitialized && !this.initializedStoreOnce && this.logger.warn(`init: i18next is already initialized. You should call init just once!`), this.isInitialized = !0, this.options.isClone || this.logger.log(`initialized`, this.options), this.emit(`initialized`, this.options), i.resolve(n), t(e, n)
                    };
                    if (this.languages && !this.isInitialized) return e(null, this.t.bind(this));
                    this.changeLanguage(this.options.lng, e)
                };
            return this.options.resources || !this.options.initAsync ? a() : setTimeout(a, 0), i
        }
        loadResources(e, t = hr) {
            let n = t,
                r = M(e) ? e : this.language;
            if (typeof e == `function` && (n = e), !this.options.resources || this.options.partialBundledLanguages) {
                if (r ?.toLowerCase() === `cimode` && (!this.options.preload || this.options.preload.length === 0)) return n();
                let e = [],
                    t = t => {
                        t && t !== `cimode` && this.services.languageUtils.toResolveHierarchy(t).forEach(t => {
                            t !== `cimode` && e.indexOf(t) < 0 && e.push(t)
                        })
                    };
                r ? t(r) : this.services.languageUtils.getFallbackCodes(this.options.fallbackLng).forEach(e => t(e)), this.options.preload ?.forEach ?.(e => t(e)), this.services.backendConnector.load(e, this.options.ns, e => {
                    !e && !this.resolvedLanguage && this.language && this.setResolvedLanguage(this.language), n(e)
                })
            } else n(null)
        }
        reloadResources(e, t, n) {
            let r = Sn();
            return typeof e == `function` && (n = e, e = void 0), typeof t == `function` && (n = t, t = void 0), e ||= this.languages, t ||= this.options.ns, n ||= hr, this.services.backendConnector.reload(e, t, e => {
                r.resolve(), n(e)
            }), r
        }
        use(e) {
            if (!e) throw Error(`You are passing an undefined module! Please check the object you are passing to i18next.use()`);
            if (!e.type) throw Error(`You are passing a wrong module! Please check the object you are passing to i18next.use()`);
            return e.type === `backend` && (this.modules.backend = e), (e.type === `logger` || e.log && e.warn && e.error) && (this.modules.logger = e), e.type === `languageDetector` && (this.modules.languageDetector = e), e.type === `i18nFormat` && (this.modules.i18nFormat = e), e.type === `postProcessor` && qn.addPostProcessor(e), e.type === `formatter` && (this.modules.formatter = e), e.type === `3rdParty` && this.modules.external.push(e), this
        }
        setResolvedLanguage(e) {
            if (e && this.languages && !([`cimode`, `dev`].indexOf(e) > -1)) {
                for (let e = 0; e < this.languages.length; e++) {
                    let t = this.languages[e];
                    if (!([`cimode`, `dev`].indexOf(t) > -1) && this.store.hasLanguageSomeTranslations(t)) {
                        this.resolvedLanguage = t;
                        break
                    }
                }!this.resolvedLanguage && this.languages.indexOf(e) < 0 && this.store.hasLanguageSomeTranslations(e) && (this.resolvedLanguage = e, this.languages.unshift(e))
            }
        }
        changeLanguage(e, t) {
            this.isLanguageChangingTo = e;
            let n = Sn();
            this.emit(`languageChanging`, e);
            let r = e => {
                    this.language = e, this.languages = this.services.languageUtils.toResolveHierarchy(e), this.resolvedLanguage = void 0, this.setResolvedLanguage(e)
                },
                i = (i, a) => {
                    a ? this.isLanguageChangingTo === e && (r(a), this.translator.changeLanguage(a), this.isLanguageChangingTo = void 0, this.emit(`languageChanged`, a), this.logger.log(`languageChanged`, a)) : this.isLanguageChangingTo = void 0, n.resolve((...e) => this.t(...e)), t && t(i, (...e) => this.t(...e))
                },
                a = t => {
                    !e && !t && this.services.languageDetector && (t = []);
                    let n = M(t) ? t : t && t[0],
                        a = this.store.hasLanguageSomeTranslations(n) ? n : this.services.languageUtils.getBestMatchFromCodes(M(t) ? [t] : t);
                    a && (this.language || r(a), this.translator.language || this.translator.changeLanguage(a), this.services.languageDetector ?.cacheUserLanguage ?.(a)), this.loadResources(a, e => {
                        i(e, a)
                    })
                };
            return !e && this.services.languageDetector && !this.services.languageDetector.async ? a(this.services.languageDetector.detect()) : !e && this.services.languageDetector && this.services.languageDetector.async ? this.services.languageDetector.detect.length === 0 ? this.services.languageDetector.detect().then(a) : this.services.languageDetector.detect(a) : a(e), n
        }
        getFixedT(e, t, n) {
            let r = (e, t, ...i) => {
                let a;
                a = typeof t == `object` ? { ...t
                } : this.options.overloadTranslationOptionHandler([e, t].concat(i)), a.lng = a.lng || r.lng, a.lngs = a.lngs || r.lngs, a.ns = a.ns || r.ns, a.keyPrefix !== `` && (a.keyPrefix = a.keyPrefix || n || r.keyPrefix);
                let o = this.options.keySeparator || `.`,
                    s;
                return a.keyPrefix && Array.isArray(e) ? s = e.map(e => (typeof e == `function` && (e = Xn(e, t)), `${a.keyPrefix}${o}${e}`)) : (typeof e == `function` && (e = Xn(e, t)), s = a.keyPrefix ? `${a.keyPrefix}${o}${e}` : e), this.t(s, a)
            };
            return M(e) ? r.lng = e : r.lngs = e, r.ns = t, r.keyPrefix = n, r
        }
        t(...e) {
            return this.translator ?.translate(...e)
        }
        exists(...e) {
            return this.translator ?.exists(...e)
        }
        setDefaultNamespace(e) {
            this.options.defaultNS = e
        }
        hasLoadedNamespace(e, t = {}) {
            if (!this.isInitialized) return this.logger.warn(`hasLoadedNamespace: i18next was not initialized`, this.languages), !1;
            if (!this.languages || !this.languages.length) return this.logger.warn(`hasLoadedNamespace: i18n.languages were undefined or empty`, this.languages), !1;
            let n = t.lng || this.resolvedLanguage || this.languages[0],
                r = this.options ? this.options.fallbackLng : !1,
                i = this.languages[this.languages.length - 1];
            if (n.toLowerCase() === `cimode`) return !0;
            let a = (e, t) => {
                let n = this.services.backendConnector.state[`${e}|${t}`];
                return n === -1 || n === 0 || n === 2
            };
            if (t.precheck) {
                let e = t.precheck(this, a);
                if (e !== void 0) return e
            }
            return !!(this.hasResourceBundle(n, e) || !this.services.backendConnector.backend || this.options.resources && !this.options.partialBundledLanguages || a(n, e) && (!r || a(i, e)))
        }
        loadNamespaces(e, t) {
            let n = Sn();
            return this.options.ns ? (M(e) && (e = [e]), e.forEach(e => {
                this.options.ns.indexOf(e) < 0 && this.options.ns.push(e)
            }), this.loadResources(e => {
                n.resolve(), t && t(e)
            }), n) : (t && t(), Promise.resolve())
        }
        loadLanguages(e, t) {
            let n = Sn();
            M(e) && (e = [e]);
            let r = this.options.preload || [],
                i = e.filter(e => r.indexOf(e) < 0 && this.services.languageUtils.isSupportedCode(e));
            return i.length ? (this.options.preload = r.concat(i), this.loadResources(e => {
                n.resolve(), t && t(e)
            }), n) : (t && t(), Promise.resolve())
        }
        dir(e) {
            if (e ||= this.resolvedLanguage || (this.languages ?.length > 0 ? this.languages[0] : this.language), !e) return `rtl`;
            try {
                let t = new Intl.Locale(e);
                if (t && t.getTextInfo) {
                    let e = t.getTextInfo();
                    if (e && e.direction) return e.direction
                }
            } catch {}
            let t = `ar.shu.sqr.ssh.xaa.yhd.yud.aao.abh.abv.acm.acq.acw.acx.acy.adf.ads.aeb.aec.afb.ajp.apc.apd.arb.arq.ars.ary.arz.auz.avl.ayh.ayl.ayn.ayp.bbz.pga.he.iw.ps.pbt.pbu.pst.prp.prd.ug.ur.ydd.yds.yih.ji.yi.hbo.men.xmn.fa.jpr.peo.pes.prs.dv.sam.ckb`.split(`.`),
                n = this.services ?.languageUtils || new er(pr());
            return e.toLowerCase().indexOf(`-latn`) > 1 ? `ltr` : t.indexOf(n.getLanguagePartFromCode(e)) > -1 || e.toLowerCase().indexOf(`-arab`) > 1 ? `rtl` : `ltr`
        }
        static createInstance(t = {}, n) {
            return new e(t, n)
        }
        cloneInstance(t = {}, n = hr) {
            let r = t.forkResourceStore;
            r && delete t.forkResourceStore;
            let i = { ...this.options,
                    ...t,
                    isClone: !0
                },
                a = new e(i);
            return (t.debug !== void 0 || t.prefix !== void 0) && (a.logger = a.logger.clone(t)), [`store`, `services`, `language`].forEach(e => {
                a[e] = this[e]
            }), a.services = { ...this.services
            }, a.services.utils = {
                hasLoadedNamespace: a.hasLoadedNamespace.bind(a)
            }, r && (a.store = new Kn(Object.keys(this.store.data).reduce((e, t) => (e[t] = { ...this.store.data[t]
            }, e[t] = Object.keys(e[t]).reduce((n, r) => (n[r] = { ...e[t][r]
            }, n), e[t]), e), {}), i), a.services.resourceStore = a.store), a.translator = new $n(a.services, i), a.translator.on(`*`, (e, ...t) => {
                a.emit(e, ...t)
            }), a.init(i, n), a.translator.options = i, a.translator.backendConnector.services.utils = {
                hasLoadedNamespace: a.hasLoadedNamespace.bind(a)
            }, a
        }
        toJSON() {
            return {
                options: this.options,
                store: this.store,
                language: this.language,
                languages: this.languages,
                resolvedLanguage: this.resolvedLanguage
            }
        }
    },
    vr = _r.createInstance();
vr.createInstance = _r.createInstance, vr.createInstance, vr.dir, vr.init, vr.loadResources, vr.reloadResources, vr.use, vr.changeLanguage, vr.getFixedT, vr.t, vr.exists, vr.setDefaultNamespace, vr.hasLoadedNamespace, vr.loadNamespaces, vr.loadLanguages;
var yr = /&(?:amp|#38|lt|#60|gt|#62|apos|#39|quot|#34|nbsp|#160|copy|#169|reg|#174|hellip|#8230|#x2F|#47);/g,
    br = {
        "&amp;": `&`,
        "&#38;": `&`,
        "&lt;": `<`,
        "&#60;": `<`,
        "&gt;": `>`,
        "&#62;": `>`,
        "&apos;": `'`,
        "&#39;": `'`,
        "&quot;": `"`,
        "&#34;": `"`,
        "&nbsp;": ` `,
        "&#160;": ` `,
        "&copy;": `©`,
        "&#169;": `©`,
        "&reg;": `®`,
        "&#174;": `®`,
        "&hellip;": `…`,
        "&#8230;": `…`,
        "&#x2F;": `/`,
        "&#47;": `/`
    },
    xr = e => br[e],
    Sr = {
        bindI18n: `languageChanged`,
        bindI18nStore: ``,
        transEmptyNodeValue: ``,
        transSupportBasicHtmlNodes: !0,
        transWrapTextNodes: ``,
        transKeepBasicHtmlNodesFor: [`br`, `strong`, `i`, `p`],
        useSuspense: !0,
        unescape: e => e.replace(yr, xr)
    },
    Cr = (e = {}) => {
        Sr = { ...Sr,
            ...e
        }
    },
    wr = {
        type: `3rdParty`,
        init(e) {
            Cr(e.options.react)
        }
    },
    Tr = (0, k.createContext)();

function Er({
    i18n: e,
    defaultNS: t,
    children: n
}) {
    let r = (0, k.useMemo)(() => ({
        i18n: e,
        defaultNS: t
    }), [e, t]);
    return (0, k.createElement)(Tr.Provider, {
        value: r
    }, n)
}
var {
    slice: Dr,
    forEach: Or
} = [];

function kr(e) {
    return Or.call(Dr.call(arguments, 1), t => {
        if (t)
            for (let n in t) e[n] === void 0 && (e[n] = t[n])
    }), e
}

function Ar(e) {
    try {
        return decodeURIComponent(e)
    } catch {
        return e
    }
}

function jr(e) {
    return typeof e == `string` && /^[A-Za-z0-9_@.-]{1,128}$/.test(e) && e.indexOf(`..`) < 0 && [`__proto__`, `constructor`, `prototype`].indexOf(e) < 0
}
var Mr = /^[\u0009\u0020-\u007e\u0080-\u00ff]+$/,
    Nr = (e, t, n = {
        path: `/`
    }) => {
        let r = n,
            i = `${e}=${encodeURIComponent(t)}`;
        if (r.maxAge > 0) {
            let e = +r.maxAge;
            if (Number.isNaN(e)) throw Error(`maxAge should be a Number`);
            i += `; Max-Age=${Math.floor(e)}`
        }
        if (r.domain) {
            if (!Mr.test(r.domain)) throw TypeError(`option domain is invalid`);
            i += `; Domain=${r.domain}`
        }
        if (r.path) {
            if (!Mr.test(r.path)) throw TypeError(`option path is invalid`);
            i += `; Path=${r.path}`
        }
        if (r.expires) {
            if (typeof r.expires.toUTCString != `function`) throw TypeError(`option expires is invalid`);
            i += `; Expires=${r.expires.toUTCString()}`
        }
        if (r.httpOnly && (i += `; HttpOnly`), r.secure && (i += `; Secure`), r.sameSite) switch (typeof r.sameSite == `string` ? r.sameSite.toLowerCase() : r.sameSite) {
            case !0:
                i += `; SameSite=Strict`;
                break;
            case `lax`:
                i += `; SameSite=Lax`;
                break;
            case `strict`:
                i += `; SameSite=Strict`;
                break;
            case `none`:
                i += `; SameSite=None`;
                break;
            default:
                throw TypeError(`option sameSite is invalid`)
        }
        return r.partitioned && (i += `; Partitioned`), i
    },
    Pr = {
        create(e, t, n, r, i = {
            path: `/`,
            sameSite: `strict`
        }) {
            n && (i.expires = new Date, i.expires.setTime(i.expires.getTime() + n * 60 * 1e3)), r && (i.domain = r), document.cookie = Nr(e, t, i)
        },
        read(e) {
            let t = `${e}=`,
                n = document.cookie.split(`;`);
            for (let e = 0; e < n.length; e++) {
                let r = n[e];
                for (; r.charAt(0) === ` `;) r = r.substring(1, r.length);
                if (r.indexOf(t) === 0) return Ar(r.substring(t.length, r.length))
            }
            return null
        },
        remove(e, t) {
            this.create(e, ``, -1, t)
        }
    },
    Fr = {
        name: `cookie`,
        lookup({
            lookupCookie: e
        }) {
            if (e && typeof document < `u`) return Pr.read(e) || void 0
        },
        cacheUserLanguage(e, {
            lookupCookie: t,
            cookieMinutes: n,
            cookieDomain: r,
            cookieOptions: i
        }) {
            t && typeof document < `u` && Pr.create(t, e, n, r, i)
        }
    },
    Ir = {
        name: `querystring`,
        lookup({
            lookupQuerystring: e
        }) {
            let t;
            if (typeof window < `u`) {
                let {
                    search: n
                } = window.location;
                !window.location.search && window.location.hash ?.indexOf(`?`) > -1 && (n = window.location.hash.substring(window.location.hash.indexOf(`?`)));
                let r = n.substring(1).split(`&`);
                for (let n = 0; n < r.length; n++) {
                    let i = r[n].indexOf(`=`);
                    i > 0 && r[n].substring(0, i) === e && (t = Ar(r[n].substring(i + 1)))
                }
            }
            return t
        }
    },
    Lr = {
        name: `hash`,
        lookup({
            lookupHash: e,
            lookupFromHashIndex: t
        }) {
            let n;
            if (typeof window < `u`) {
                let {
                    hash: r
                } = window.location;
                if (r && r.length > 2) {
                    let i = r.substring(1);
                    if (e) {
                        let t = i.split(`&`);
                        for (let r = 0; r < t.length; r++) {
                            let i = t[r].indexOf(`=`);
                            i > 0 && t[r].substring(0, i) === e && (n = Ar(t[r].substring(i + 1)))
                        }
                    }
                    if (n) return n;
                    if (!n && t > -1) {
                        let e = r.match(/\/([a-zA-Z][a-zA-Z0-9-]*)?/g);
                        return Array.isArray(e) ? e[typeof t == `number` ? t : 0] ?.replace(`/`, ``) : void 0
                    }
                }
            }
            return n
        }
    },
    Rr = null,
    zr = () => {
        if (Rr !== null) return Rr;
        try {
            if (Rr = typeof window < `u` && window.localStorage !== null, !Rr) return !1;
            let e = `i18next.translate.boo`;
            window.localStorage.setItem(e, `foo`), window.localStorage.removeItem(e)
        } catch {
            Rr = !1
        }
        return Rr
    },
    Br = {
        name: `localStorage`,
        lookup({
            lookupLocalStorage: e
        }) {
            if (e && zr()) return window.localStorage.getItem(e) || void 0
        },
        cacheUserLanguage(e, {
            lookupLocalStorage: t
        }) {
            t && zr() && window.localStorage.setItem(t, e)
        }
    },
    Vr = null,
    Hr = () => {
        if (Vr !== null) return Vr;
        try {
            if (Vr = typeof window < `u` && window.sessionStorage !== null, !Vr) return !1;
            let e = `i18next.translate.boo`;
            window.sessionStorage.setItem(e, `foo`), window.sessionStorage.removeItem(e)
        } catch {
            Vr = !1
        }
        return Vr
    },
    Ur = {
        name: `sessionStorage`,
        lookup({
            lookupSessionStorage: e
        }) {
            if (e && Hr()) return window.sessionStorage.getItem(e) || void 0
        },
        cacheUserLanguage(e, {
            lookupSessionStorage: t
        }) {
            t && Hr() && window.sessionStorage.setItem(t, e)
        }
    },
    Wr = {
        name: `navigator`,
        lookup(e) {
            let t = [];
            if (typeof navigator < `u`) {
                let {
                    languages: e,
                    userLanguage: n,
                    language: r
                } = navigator;
                if (e)
                    for (let n = 0; n < e.length; n++) t.push(e[n]);
                n && t.push(n), r && t.push(r)
            }
            return t.length > 0 ? t : void 0
        }
    },
    Gr = {
        name: `htmlTag`,
        lookup({
            htmlTag: e
        }) {
            let t, n = e || (typeof document < `u` ? document.documentElement : null);
            return n && typeof n.getAttribute == `function` && (t = n.getAttribute(`lang`)), t
        }
    },
    Kr = {
        name: `path`,
        lookup({
            lookupFromPathIndex: e
        }) {
            if (typeof window > `u`) return;
            let t = window.location.pathname.match(/\/([a-zA-Z][a-zA-Z0-9-]*)?/g);
            if (Array.isArray(t)) return t[typeof e == `number` ? e : 0] ?.replace(`/`, ``)
        }
    },
    qr = {
        name: `subdomain`,
        lookup({
            lookupFromSubdomainIndex: e
        }) {
            let t = typeof e == `number` ? e : 0,
                n = typeof window < `u` && window.location ?.hostname ?.split(`.`).slice(t).join(`.`),
                r = n && n.match(/^(\w{2,5}(?:-(?:[a-z]{4}|[a-z]{2}|\d{3}))*)\.(([a-z0-9-]{1,63}\.[a-z]{2,6})|localhost)/i);
            if (r) return r[1]
        }
    },
    Jr = !1;
try {
    document.cookie, Jr = !0
} catch {}
var Yr = [`querystring`, `cookie`, `localStorage`, `sessionStorage`, `navigator`, `htmlTag`];
Jr || Yr.splice(1, 1);
var Xr = () => ({
        order: Yr,
        lookupQuerystring: `lng`,
        lookupCookie: `i18next`,
        lookupLocalStorage: `i18nextLng`,
        lookupSessionStorage: `i18nextLng`,
        caches: [`localStorage`],
        excludeCacheFor: [`cimode`],
        convertDetectedLanguage: e => e
    }),
    Zr = class {
        constructor(e, t = {}) {
            this.type = `languageDetector`, this.detectors = {}, this.init(e, t)
        }
        init(e = {
            languageUtils: {}
        }, t = {}, n = {}) {
            this.services = e, this.options = kr(t, this.options || {}, Xr()), typeof this.options.convertDetectedLanguage == `string` && this.options.convertDetectedLanguage.indexOf(`15897`) > -1 && (this.options.convertDetectedLanguage = e => e.replace(`-`, `_`)), this.options.lookupFromUrlIndex && (this.options.lookupFromPathIndex = this.options.lookupFromUrlIndex), this.i18nOptions = n, this.addDetector(Fr), this.addDetector(Ir), this.addDetector(Br), this.addDetector(Ur), this.addDetector(Wr), this.addDetector(Gr), this.addDetector(Kr), this.addDetector(qr), this.addDetector(Lr)
        }
        addDetector(e) {
            return this.detectors[e.name] = e, this
        }
        detect(e = this.options.order) {
            let t = [];
            return e.forEach(e => {
                if (this.detectors[e]) {
                    let n = this.detectors[e].lookup(this.options);
                    n && typeof n == `string` && (n = [n]), n && (t = t.concat(n))
                }
            }), t = t.filter(e => jr(e)).map(e => this.options.convertDetectedLanguage(e)), this.services && this.services.languageUtils && this.services.languageUtils.getBestMatchFromCodes ? t : t.length > 0 ? t[0] : null
        }
        cacheUserLanguage(e, t = this.options.caches) {
            t && (this.options.excludeCacheFor && this.options.excludeCacheFor.indexOf(e) > -1 || t.forEach(t => {
                this.detectors[t] && this.detectors[t].cacheUserLanguage(e, this.options)
            }))
        }
    };
Zr.type = `languageDetector`;
var Qr = Object.assign({}),
    $r = {};
Object.keys(Qr).forEach(e => {
    let t = e.match(/\.\/([^/]+)\/([^/]+)\.ts$/);
    if (t) {
        let [, n] = t, r = Qr[e];
        $r[n] || ($r[n] = {
            translation: {}
        }), r.default && ($r[n].translation = { ...$r[n].translation,
            ...r.default
        })
    }
}), vr.use(Zr).use(wr).init({
    lng: `en`,
    fallbackLng: `en`,
    debug: !1,
    resources: $r,
    interpolation: {
        escapeValue: !1
    }
});
var ei = vr,
    ti = o((e => {
        function t(e, t) {
            var n = e.length;
            for (e.push(t); 0 < n;) {
                var r = n - 1 >>> 1,
                    a = e[r];
                if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
                else break
            }
        }

        function n(e) {
            return e.length === 0 ? null : e[0]
        }

        function r(e) {
            if (e.length === 0) return null;
            var t = e[0],
                n = e.pop();
            if (n !== t) {
                e[0] = n;
                for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
                    var s = 2 * (r + 1) - 1,
                        c = e[s],
                        l = s + 1,
                        u = e[l];
                    if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
                    else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
                    else break
                }
            }
            return t
        }

        function i(e, t) {
            var n = e.sortIndex - t.sortIndex;
            return n === 0 ? e.id - t.id : n
        }
        if (e.unstable_now = void 0, typeof performance == `object` && typeof performance.now == `function`) {
            var a = performance;
            e.unstable_now = function() {
                return a.now()
            }
        } else {
            var o = Date,
                s = o.now();
            e.unstable_now = function() {
                return o.now() - s
            }
        }
        var c = [],
            l = [],
            u = 1,
            d = null,
            f = 3,
            p = !1,
            m = !1,
            h = !1,
            g = !1,
            _ = typeof setTimeout == `function` ? setTimeout : null,
            v = typeof clearTimeout == `function` ? clearTimeout : null,
            y = typeof setImmediate < `u` ? setImmediate : null;

        function b(e) {
            for (var i = n(l); i !== null;) {
                if (i.callback === null) r(l);
                else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
                else break;
                i = n(l)
            }
        }

        function ee(e) {
            if (h = !1, b(e), !m) {
                if (n(c) !== null) m = !0, x || (x = !0, ne());
                else {
                    var t = n(l);
                    t !== null && ae(ee, t.startTime - e)
                }
            }
        }
        var x = !1,
            S = -1,
            C = 5,
            w = -1;

        function T() {
            return g ? !0 : !(e.unstable_now() - w < C)
        }

        function te() {
            if (g = !1, x) {
                var t = e.unstable_now();
                w = t;
                var i = !0;
                try {
                    e: {
                        m = !1,
                        h && (h = !1, v(S), S = -1),
                        p = !0;
                        var a = f;
                        try {
                            t: {
                                for (b(t), d = n(c); d !== null && !(d.expirationTime > t && T());) {
                                    var o = d.callback;
                                    if (typeof o == `function`) {
                                        d.callback = null, f = d.priorityLevel;
                                        var s = o(d.expirationTime <= t);
                                        if (t = e.unstable_now(), typeof s == `function`) {
                                            d.callback = s, b(t), i = !0;
                                            break t
                                        }
                                        d === n(c) && r(c), b(t)
                                    } else r(c);
                                    d = n(c)
                                }
                                if (d !== null) i = !0;
                                else {
                                    var u = n(l);
                                    u !== null && ae(ee, u.startTime - t), i = !1
                                }
                            }
                            break e
                        }
                        finally {
                            d = null, f = a, p = !1
                        }
                        i = void 0
                    }
                }
                finally {
                    i ? ne() : x = !1
                }
            }
        }
        var ne;
        if (typeof y == `function`) ne = function() {
            y(te)
        };
        else if (typeof MessageChannel < `u`) {
            var re = new MessageChannel,
                ie = re.port2;
            re.port1.onmessage = te, ne = function() {
                ie.postMessage(null)
            }
        } else ne = function() {
            _(te, 0)
        };

        function ae(t, n) {
            S = _(function() {
                t(e.unstable_now())
            }, n)
        }
        e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
            e.callback = null
        }, e.unstable_forceFrameRate = function(e) {
            0 > e || 125 < e ? console.error(`forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported`) : C = 0 < e ? Math.floor(1e3 / e) : 5
        }, e.unstable_getCurrentPriorityLevel = function() {
            return f
        }, e.unstable_next = function(e) {
            switch (f) {
                case 1:
                case 2:
                case 3:
                    var t = 3;
                    break;
                default:
                    t = f
            }
            var n = f;
            f = t;
            try {
                return e()
            } finally {
                f = n
            }
        }, e.unstable_requestPaint = function() {
            g = !0
        }, e.unstable_runWithPriority = function(e, t) {
            switch (e) {
                case 1:
                case 2:
                case 3:
                case 4:
                case 5:
                    break;
                default:
                    e = 3
            }
            var n = f;
            f = e;
            try {
                return t()
            } finally {
                f = n
            }
        }, e.unstable_scheduleCallback = function(r, i, a) {
            var o = e.unstable_now();
            switch (typeof a == `object` && a ? (a = a.delay, a = typeof a == `number` && 0 < a ? o + a : o) : a = o, r) {
                case 1:
                    var s = -1;
                    break;
                case 2:
                    s = 250;
                    break;
                case 5:
                    s = 0x3fffffff;
                    break;
                case 4:
                    s = 1e4;
                    break;
                default:
                    s = 5e3
            }
            return s = a + s, r = {
                id: u++,
                callback: i,
                priorityLevel: r,
                startTime: a,
                expirationTime: s,
                sortIndex: -1
            }, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(S), S = -1) : h = !0, ae(ee, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, x || (x = !0, ne()))), r
        }, e.unstable_shouldYield = T, e.unstable_wrapCallback = function(e) {
            var t = f;
            return function() {
                var n = f;
                f = t;
                try {
                    return e.apply(this, arguments)
                } finally {
                    f = n
                }
            }
        }
    })),
    ni = o(((e, t) => {
        t.exports = ti()
    })),
    ri = o((e => {
        var t = kt();

        function n(e) {
            var t = `https://react.dev/errors/` + e;
            if (1 < arguments.length) {
                t += `?args[]=` + encodeURIComponent(arguments[1]);
                for (var n = 2; n < arguments.length; n++) t += `&args[]=` + encodeURIComponent(arguments[n])
            }
            return `Minified React error #` + e + `; visit ` + t + ` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`
        }

        function r() {}
        var i = {
                d: {
                    f: r,
                    r: function() {
                        throw Error(n(522))
                    },
                    D: r,
                    C: r,
                    L: r,
                    m: r,
                    X: r,
                    S: r,
                    M: r
                },
                p: 0,
                findDOMNode: null
            },
            a = Symbol.for(`react.portal`),
            o = Symbol.for(`react.recoverable`),
            s = Symbol.for(`react.optimistic_key`);

        function c(e, t, n) {
            var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
            return {
                $$typeof: a,
                key: r == null ? null : r === s ? s : `` + r,
                children: e,
                containerInfo: t,
                implementation: n
            }
        }
        var l = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;

        function u(e, t) {
            if (e === `font`) return ``;
            if (typeof t == `string`) return t === `use-credentials` ? t : ``
        }
        e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
            return {
                $$typeof: o,
                _reason: e
            }
        }, e.createPortal = function(e, t) {
            var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
            if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
            return c(e, t, null, r)
        }, e.flushSync = function(e) {
            var t = l.T,
                n = i.p;
            try {
                if (l.T = null, i.p = 2, e) return e()
            } finally {
                l.T = t, i.p = n, i.d.f()
            }
        }, e.preconnect = function(e, t) {
            typeof e == `string` && (t ? (t = t.crossOrigin, t = typeof t == `string` ? t === `use-credentials` ? t : `` : void 0) : t = null, i.d.C(e, t))
        }, e.prefetchDNS = function(e) {
            typeof e == `string` && i.d.D(e)
        }, e.preinit = function(e, t) {
            if (typeof e == `string` && t && typeof t.as == `string`) {
                var n = t.as,
                    r = u(n, t.crossOrigin),
                    a = typeof t.integrity == `string` ? t.integrity : void 0,
                    o = typeof t.fetchPriority == `string` ? t.fetchPriority : void 0;
                n === `style` ? i.d.S(e, typeof t.precedence == `string` ? t.precedence : void 0, {
                    crossOrigin: r,
                    integrity: a,
                    fetchPriority: o
                }) : n === `script` && i.d.X(e, {
                    crossOrigin: r,
                    integrity: a,
                    fetchPriority: o,
                    nonce: typeof t.nonce == `string` ? t.nonce : void 0
                })
            }
        }, e.preinitModule = function(e, t) {
            if (typeof e == `string`) {
                if (typeof t == `object` && t) {
                    if (t.as == null || t.as === `script`) {
                        var n = u(t.as, t.crossOrigin);
                        i.d.M(e, {
                            crossOrigin: n,
                            integrity: typeof t.integrity == `string` ? t.integrity : void 0,
                            nonce: typeof t.nonce == `string` ? t.nonce : void 0,
                            fetchPriority: typeof t.fetchPriority == `string` ? t.fetchPriority : void 0
                        })
                    }
                } else t ?? i.d.M(e)
            }
        }, e.preload = function(e, t) {
            if (typeof e == `string` && typeof t == `object` && t && typeof t.as == `string`) {
                var n = t.as,
                    r = u(n, t.crossOrigin);
                i.d.L(e, n, {
                    crossOrigin: r,
                    integrity: typeof t.integrity == `string` ? t.integrity : void 0,
                    nonce: typeof t.nonce == `string` ? t.nonce : void 0,
                    type: typeof t.type == `string` ? t.type : void 0,
                    fetchPriority: typeof t.fetchPriority == `string` ? t.fetchPriority : void 0,
                    referrerPolicy: typeof t.referrerPolicy == `string` ? t.referrerPolicy : void 0,
                    imageSrcSet: typeof t.imageSrcSet == `string` ? t.imageSrcSet : void 0,
                    imageSizes: typeof t.imageSizes == `string` ? t.imageSizes : void 0,
                    media: typeof t.media == `string` ? t.media : void 0
                })
            }
        }, e.preloadModule = function(e, t) {
            if (typeof e == `string`) {
                if (t) {
                    var n = u(t.as, t.crossOrigin);
                    i.d.m(e, {
                        as: typeof t.as == `string` && t.as !== `script` ? t.as : void 0,
                        crossOrigin: n,
                        integrity: typeof t.integrity == `string` ? t.integrity : void 0,
                        nonce: typeof t.nonce == `string` ? t.nonce : void 0,
                        fetchPriority: typeof t.fetchPriority == `string` ? t.fetchPriority : void 0
                    })
                } else i.d.m(e)
            }
        }, e.requestFormReset = function(e) {
            i.d.r(e)
        }, e.unstable_batchedUpdates = function(e, t) {
            return e(t)
        }, e.useFormState = function(e, t, n) {
            return l.H.useFormState(e, t, n)
        }, e.useFormStatus = function() {
            return l.H.useHostTransitionStatus()
        }, e.version = `19.3.1`
    })),
    ii = o(((e, t) => {
        function n() {
            if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < `u` && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == `function`) try {
                __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)
            } catch (e) {
                console.error(e)
            }
        }
        n(), t.exports = ri()
    })),
    ai = o((e => {
        var t = ni(),
            n = kt(),
            r = ii();

        function i(e) {
            var t = `https://react.dev/errors/` + e;
            if (1 < arguments.length) {
                t += `?args[]=` + encodeURIComponent(arguments[1]);
                for (var n = 2; n < arguments.length; n++) t += `&args[]=` + encodeURIComponent(arguments[n])
            }
            return `Minified React error #` + e + `; visit ` + t + ` for the full message or use the non-minified dev environment for full errors and additional helpful warnings.`
        }

        function a(e) {
            return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11)
        }

        function o(e) {
            for (var t = e, n = t; n && !n.alternate;) t = n, t.flags & 4098 && (e = t.return), n = t.return;
            for (; t.return;) t = t.return;
            return t.tag === 3 ? e : null
        }

        function s(e) {
            if (e.tag === 13) {
                var t = e.memoizedState;
                if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated
            }
            return null
        }

        function c(e) {
            if (e.tag === 31) {
                var t = e.memoizedState;
                if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated
            }
            return null
        }

        function l(e) {
            if (o(e) !== e) throw Error(i(188))
        }

        function u(e) {
            var t = e.alternate;
            if (!t) {
                if (t = o(e), t === null) throw Error(i(188));
                return t === e ? e : null
            }
            for (var n = e, r = t;;) {
                var a = n.return;
                if (a === null) break;
                var s = a.alternate;
                if (s === null) {
                    if (r = a.return, r !== null) {
                        n = r;
                        continue
                    }
                    break
                }
                if (a.child === s.child) {
                    for (s = a.child; s;) {
                        if (s === n) return l(a), e;
                        if (s === r) return l(a), t;
                        s = s.sibling
                    }
                    throw Error(i(188))
                }
                if (n.return !== r.return) n = a, r = s;
                else {
                    for (var c = !1, u = a.child; u;) {
                        if (u === n) {
                            c = !0, n = a, r = s;
                            break
                        }
                        if (u === r) {
                            c = !0, r = a, n = s;
                            break
                        }
                        u = u.sibling
                    }
                    if (!c) {
                        for (u = s.child; u;) {
                            if (u === n) {
                                c = !0, n = s, r = a;
                                break
                            }
                            if (u === r) {
                                c = !0, r = s, n = a;
                                break
                            }
                            u = u.sibling
                        }
                        if (!c) throw Error(i(189))
                    }
                }
                if (n.alternate !== r) throw Error(i(190))
            }
            if (n.tag !== 3) throw Error(i(188));
            return n.stateNode.current === n ? e : t
        }

        function d(e) {
            var t = e.tag;
            if (t === 5 || t === 26 || t === 27 || t === 6) return e;
            for (e = e.child; e !== null;) {
                if (t = d(e), t !== null) return t;
                e = e.sibling
            }
            return null
        }

        function f(e, t, n, r, i, a) {
            for (; e !== null;) {
                if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && f(e.child, t, n, r, i, a)) return !0;
                e = e.sibling
            }
            return !1
        }

        function p(e) {
            for (e = e.return; e !== null;) {
                if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
                e = e.return
            }
            return null
        }

        function m(e) {
            var t = !1;
            for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
            return t
        }

        function h(e) {
            var t = [null, null],
                n = p(e);
            return n === null || g(t, e, n.child, {
                foundSelf: !1
            }), t
        }

        function g(e, t, n, r) {
            for (; n !== null;) {
                if (n === t) r.foundSelf = !0;
                else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
                    if (r.foundSelf) return e[1] = n, !0;
                    e[0] = n
                } else if ((n.tag !== 22 || n.memoizedState === null) && g(e, t, n.child, r)) return !0;
                n = n.sibling
            }
            return !1
        }

        function _(e) {
            switch (e.tag) {
                case 5:
                case 27:
                case 6:
                    return e.stateNode;
                case 3:
                    return e.stateNode.containerInfo;
                default:
                    throw Error(i(559))
            }
        }
        var v = null,
            y = null;

        function b(e, t, n) {
            return e === n || e === t && (v = e, !0)
        }

        function ee(e, t, n) {
            return e === n ? (y = e, !1) : e === t && (y !== null && (v = e), !0)
        }

        function x(e) {
            if (e === null) return null;
            do e = e === null ? null : e.return; while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
            return e || null
        }

        function S(e, t, n) {
            for (var r = 0, i = e; i; i = n(i)) r++;
            i = 0;
            for (var a = t; a; a = n(a)) i++;
            for (; 0 < r - i;) e = n(e), r--;
            for (; 0 < i - r;) t = n(t), i--;
            for (; r--;) {
                if (e === t || t !== null && e === t.alternate) return e;
                e = n(e), t = n(t)
            }
            return null
        }
        var C = Object.assign,
            w = Symbol.for(`react.element`),
            T = Symbol.for(`react.transitional.element`),
            te = Symbol.for(`react.portal`),
            ne = Symbol.for(`react.fragment`),
            re = Symbol.for(`react.strict_mode`),
            ie = Symbol.for(`react.profiler`),
            ae = Symbol.for(`react.consumer`),
            oe = Symbol.for(`react.context`),
            se = Symbol.for(`react.forward_ref`),
            ce = Symbol.for(`react.suspense`),
            le = Symbol.for(`react.suspense_list`),
            ue = Symbol.for(`react.memo`),
            de = Symbol.for(`react.lazy`),
            fe = Symbol.for(`react.activity`),
            pe = Symbol.for(`react.legacy_hidden`),
            me = Symbol.for(`react.memo_cache_sentinel`),
            he = Symbol.for(`react.view_transition`),
            ge = Symbol.for(`react.recoverable`),
            _e = Symbol.iterator;

        function ve(e) {
            return typeof e != `object` || !e ? null : (e = _e && e[_e] || e[`@@iterator`], typeof e == `function` ? e : null)
        }
        var ye = Symbol.for(`react.client.reference`);

        function be(e) {
            if (e == null) return null;
            if (typeof e == `function`) return e.$$typeof === ye ? null : e.displayName || e.name || null;
            if (typeof e == `string`) return e;
            switch (e) {
                case ne:
                    return `Fragment`;
                case ie:
                    return `Profiler`;
                case re:
                    return `StrictMode`;
                case ce:
                    return `Suspense`;
                case le:
                    return `SuspenseList`;
                case fe:
                    return `Activity`;
                case he:
                    return `ViewTransition`
            }
            if (typeof e == `object`) switch (e.$$typeof) {
                case te:
                    return `Portal`;
                case oe:
                    return e.displayName || `Context`;
                case ae:
                    return (e._context.displayName || `Context`) + `.Consumer`;
                case se:
                    var t = e.render;
                    return e = e.displayName, e ||= (e = t.displayName || t.name || ``, e === `` ? `ForwardRef` : `ForwardRef(` + e + `)`), e;
                case ue:
                    return t = e.displayName || null, t === null ? be(e.type) || `Memo` : t;
                case de:
                    t = e._payload, e = e._init;
                    try {
                        return be(e(t))
                    } catch {}
            }
            return null
        }
        var xe = Array.isArray,
            E = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
            D = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
            Se = {
                pending: !1,
                data: null,
                method: null,
                action: null
            },
            Ce = [],
            we = -1;

        function Te(e) {
            return {
                current: e
            }
        }

        function Ee(e) {
            0 > we || (e.current = Ce[we], Ce[we] = null, we--)
        }

        function O(e, t) {
            we++, Ce[we] = e.current, e.current = t
        }
        var De = Te(null),
            Oe = Te(null),
            ke = Te(null),
            Ae = Te(null);

        function je(e, t) {
            switch (O(ke, t), O(Oe, e), O(De, null), t.nodeType) {
                case 9:
                case 11:
                    e = (e = t.documentElement) && (e = e.namespaceURI) ? up(e) : 0;
                    break;
                default:
                    if (e = t.tagName, t = t.namespaceURI) t = up(t), e = dp(t, e);
                    else switch (e) {
                        case `svg`:
                            e = 1;
                            break;
                        case `math`:
                            e = 2;
                            break;
                        default:
                            e = 0
                    }
            }
            Ee(De), O(De, e)
        }

        function Me() {
            Ee(De), Ee(Oe), Ee(ke)
        }

        function Ne(e) {
            var t = e.memoizedState;
            t !== null && (sh._currentValue = t.memoizedState, O(Ae, e)), t = De.current;
            var n = dp(t, e.type);
            t !== n && (O(Oe, e), O(De, n))
        }

        function Pe(e) {
            Oe.current === e && (Ee(De), Ee(Oe)), Ae.current === e && (Ee(Ae), sh._currentValue = Se)
        }
        var Fe, Ie;

        function Le(e) {
            if (Fe === void 0) try {
                throw Error()
            } catch (e) {
                var t = e.stack.trim().match(/\n( *(at )?)/);
                Fe = t && t[1] || ``, Ie = -1 < e.stack.indexOf(`
    at`) ? ` (<anonymous>)` : -1 < e.stack.indexOf(`@`) ? `@unknown:0:0` : ``
            }
            return `
` + Fe + e + Ie
        }
        var Re = !1;

        function ze(e, t) {
            if (!e || Re) return ``;
            Re = !0;
            var n = Error.prepareStackTrace;
            Error.prepareStackTrace = void 0;
            try {
                var r = {
                    DetermineComponentFrameRoot: function() {
                        try {
                            if (t) {
                                var n = function() {
                                    throw Error()
                                };
                                if (Object.defineProperty(n.prototype, "props", {
                                        set: function() {
                                            throw Error()
                                        }
                                    }), typeof Reflect == `object` && Reflect.construct) {
                                    try {
                                        Reflect.construct(n, [])
                                    } catch (e) {
                                        var r = e
                                    }
                                    Reflect.construct(e, [], n)
                                } else {
                                    try {
                                        n.call()
                                    } catch (e) {
                                        r = e
                                    }
                                    n = !1;
                                    try {
                                        var i = Object.getOwnPropertyDescriptor(e.prototype, `props`);
                                        Object.defineProperty(e.prototype, "props", {
                                            configurable: !0,
                                            set: function() {
                                                throw Error()
                                            }
                                        }), n = !0, new e
                                    } finally {
                                        n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i))
                                    }
                                }
                            } else {
                                try {
                                    throw Error()
                                } catch (e) {
                                    r = e
                                }(n = e()) && typeof n.catch == `function` && n.catch(function() {})
                            }
                        } catch (e) {
                            if (e && r && typeof e.stack == `string`) return [e.stack, r.stack]
                        }
                        return [null, null]
                    }
                };
                r.DetermineComponentFrameRoot.displayName = `DetermineComponentFrameRoot`;
                var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, `name`);
                i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", {
                    value: `DetermineComponentFrameRoot`
                });
                var a = r.DetermineComponentFrameRoot(),
                    o = a[0],
                    s = a[1];
                if (o && s) {
                    var c = o.split(`
`),
                        l = s.split(`
`);
                    for (i = r = 0; r < c.length && !c[r].includes(`DetermineComponentFrameRoot`);) r++;
                    for (; i < l.length && !l[i].includes(`DetermineComponentFrameRoot`);) i++;
                    if (r === c.length || i === l.length)
                        for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
                    for (; 1 <= r && 0 <= i; r--, i--)
                        if (c[r] !== l[i]) {
                            if (r !== 1 || i !== 1)
                                do
                                    if (r--, i--, 0 > i || c[r] !== l[i]) {
                                        var u = `
` + c[r].replace(` at new `, ` at `);
                                        return e.displayName && u.includes(`<anonymous>`) && (u = u.replace(`<anonymous>`, e.displayName)), u
                                    }
                            while (1 <= r && 0 <= i);
                            break
                        }
                }
            } finally {
                Re = !1, Error.prepareStackTrace = n
            }
            return (n = e ? e.displayName || e.name : ``) ? Le(n) : ``
        }

        function Be(e, t) {
            switch (e.tag) {
                case 26:
                case 27:
                case 5:
                    return Le(e.type);
                case 16:
                    return Le(`Lazy`);
                case 13:
                    return e.child !== t && t !== null ? Le(`Suspense Fallback`) : Le(`Suspense`);
                case 19:
                    return Le(`SuspenseList`);
                case 0:
                case 15:
                    return ze(e.type, !1);
                case 11:
                    return ze(e.type.render, !1);
                case 1:
                    return ze(e.type, !0);
                case 31:
                    return Le(`Activity`);
                case 30:
                    return Le(`ViewTransition`);
                default:
                    return ``
            }
        }

        function Ve(e) {
            try {
                var t = ``,
                    n = null;
                do t += Be(e, n), n = e, e = e.return; while (e);
                return t
            } catch (e) {
                return `
Error generating stack: ` + e.message + `
` + e.stack
            }
        }
        var He = Object.prototype.hasOwnProperty,
            Ue = t.unstable_scheduleCallback,
            We = t.unstable_cancelCallback,
            Ge = t.unstable_shouldYield,
            Ke = t.unstable_requestPaint,
            qe = t.unstable_now,
            Je = t.unstable_getCurrentPriorityLevel,
            Ye = t.unstable_ImmediatePriority,
            Xe = t.unstable_UserBlockingPriority,
            Ze = t.unstable_NormalPriority,
            Qe = t.unstable_LowPriority,
            $e = t.unstable_IdlePriority,
            et = t.log,
            tt = t.unstable_setDisableYieldValue,
            nt = null,
            rt = null;

        function it(e) {
            if (typeof et == `function` && tt(e), rt && typeof rt.setStrictMode == `function`) try {
                rt.setStrictMode(nt, e)
            } catch {}
        }
        var at = Math.clz32 ? Math.clz32 : ct,
            ot = Math.log,
            st = Math.LN2;

        function ct(e) {
            return e >>>= 0, e === 0 ? 32 : 31 - (ot(e) / st | 0) | 0
        }
        var lt = 256,
            ut = 262144,
            dt = 4194304;

        function ft(e) {
            var t = e & 42;
            if (t !== 0) return t;
            switch (e & -e) {
                case 1:
                    return 1;
                case 2:
                    return 2;
                case 4:
                    return 4;
                case 8:
                    return 8;
                case 16:
                    return 16;
                case 32:
                    return 32;
                case 64:
                    return 64;
                case 128:
                    return 128;
                case 256:
                case 512:
                case 1024:
                case 2048:
                case 4096:
                case 8192:
                case 16384:
                case 32768:
                case 65536:
                case 131072:
                    return e & -e;
                case 262144:
                case 524288:
                case 1048576:
                case 2097152:
                    return e & 3932160;
                case 4194304:
                case 8388608:
                case 16777216:
                case 33554432:
                    return e & 62914560;
                case 67108864:
                    return 67108864;
                case 0x8000000:
                    return 0x8000000;
                case 268435456:
                    return 268435456;
                case 536870912:
                    return 536870912;
                case 0x40000000:
                    return 0;
                default:
                    return e
            }
        }

        function pt(e, t, n) {
            var r = e.pendingLanes;
            if (r === 0) return 0;
            var i = 0,
                a = e.suspendedLanes,
                o = e.pingedLanes;
            e = e.warmLanes;
            var s = r & 0x7ffffff;
            return s === 0 ? (s = r & ~a, s === 0 ? o === 0 ? n || (n = r & ~e, n !== 0 && (i = ft(n))) : i = ft(o) : i = ft(s)) : (r = s & ~a, r === 0 ? (o &= s, o === 0 ? n || (n = s & ~e, n !== 0 && (i = ft(n))) : i = ft(o)) : i = ft(r)), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i
        }

        function mt(e, t) {
            return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0
        }

        function ht(e, t) {
            t & 8 && (t |= t & 32);
            var n = e.entangledLanes;
            if (n !== 0)
                for (e = e.entanglements, n &= t; 0 < n;) {
                    var r = 31 - at(n),
                        i = 1 << r;
                    t |= e[r], n &= ~i
                }
            return t
        }

        function gt(e, t) {
            switch (e) {
                case 1:
                case 2:
                case 4:
                case 8:
                case 64:
                    return t + 250;
                case 16:
                case 32:
                case 128:
                case 256:
                case 512:
                case 1024:
                case 2048:
                case 4096:
                case 8192:
                case 16384:
                case 32768:
                case 65536:
                case 131072:
                case 262144:
                case 524288:
                case 1048576:
                case 2097152:
                    return t + 5e3;
                default:
                    return -1
            }
        }

        function _t() {
            var e = dt;
            return dt <<= 1, !(dt & 62914560) && (dt = 4194304), e
        }

        function vt(e) {
            for (var t = [], n = 0; 31 > n; n++) t.push(e);
            return t
        }

        function yt(e, t) {
            e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0)
        }

        function bt(e, t, n, r, i, a) {
            var o = e.pendingLanes;
            e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
            var s = e.entanglements,
                c = e.expirationTimes,
                l = e.hiddenUpdates;
            for (n = o & ~n; 0 < n;) {
                var u = 31 - at(n),
                    d = 1 << u;
                s[u] = 0, c[u] = -1;
                var f = l[u];
                if (f !== null)
                    for (l[u] = null, u = 0; u < f.length; u++) {
                        var p = f[u];
                        p !== null && (p.lane &= -536870913)
                    }
                n &= ~d
            }
            r !== 0 && xt(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t))
        }

        function xt(e, t, n) {
            e.pendingLanes |= t, e.suspendedLanes &= ~t;
            var r = 31 - at(t);
            e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930
        }

        function St(e, t) {
            var n = e.entangledLanes |= t;
            for (e = e.entanglements; n;) {
                var r = 31 - at(n),
                    i = 1 << r;
                i & t | e[r] & t && (e[r] |= t), n &= ~i
            }
        }

        function Ct(e, t) {
            var n = t & -t;
            return n = n & 42 ? 1 : wt(n), (n & (e.suspendedLanes | t)) === 0 ? n : 0
        }

        function wt(e) {
            switch (e) {
                case 2:
                    e = 1;
                    break;
                case 8:
                    e = 4;
                    break;
                case 32:
                    e = 16;
                    break;
                case 256:
                case 512:
                case 1024:
                case 2048:
                case 4096:
                case 8192:
                case 16384:
                case 32768:
                case 65536:
                case 131072:
                case 262144:
                case 524288:
                case 1048576:
                case 2097152:
                case 4194304:
                case 8388608:
                case 16777216:
                case 33554432:
                    e = 128;
                    break;
                case 268435456:
                    e = 0x8000000;
                    break;
                default:
                    e = 0
            }
            return e
        }

        function Tt(e) {
            return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2
        }

        function Et() {
            var e = D.p;
            return e === 0 ? (e = window.event, e === void 0 ? 32 : Ch(e.type)) : e
        }

        function Dt(e, t) {
            var n = D.p;
            try {
                return D.p = e, t()
            } finally {
                D.p = n
            }
        }
        var Ot = Math.random().toString(36).slice(2),
            At = `__reactFiber$` + Ot,
            jt = `__reactProps$` + Ot,
            Mt = `__reactContainer$` + Ot,
            Nt = `__reactEvents$` + Ot,
            k = `__reactListeners$` + Ot,
            A = `__reactHandles$` + Ot,
            Pt = `__reactResources$` + Ot,
            Ft = `__reactMarker$` + Ot,
            It = `__reactLoad$` + Ot;

        function Lt(e) {
            delete e[At], delete e[jt], delete e[k], delete e[A]
        }

        function Rt(e) {
            var t;
            if (t = e[At]) return t;
            for (var n = e.parentNode; n;) {
                if (t = n[Mt] || n[At]) {
                    if (n = t.alternate, t.child !== null || n !== null && n.child !== null)
                        for (e = fm(e); e !== null;) {
                            if (n = e[At]) return n;
                            e = fm(e)
                        }
                    return t
                }
                e = n, n = e.parentNode
            }
            return null
        }

        function zt(e) {
            if (e = e[At] || e[Mt]) {
                var t = e.tag;
                if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e
            }
            return null
        }

        function Bt(e) {
            var t = e.tag;
            if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
            throw Error(i(33))
        }

        function Vt(e) {
            var t = e[Pt];
            return t ||= e[Pt] = {
                hoistableStyles: new Map,
                hoistableScripts: new Map
            }, t
        }

        function Ht(e) {
            e[Ft] = !0
        }

        function Ut(e) {
            e[It] = void 0
        }
        var Wt = new Set,
            Gt = {};

        function Kt(e, t) {
            qt(e, t), qt(e + `Capture`, t)
        }

        function qt(e, t) {
            for (Gt[e] = t, e = 0; e < t.length; e++) Wt.add(t[e])
        }
        var Jt = RegExp(`^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`),
            Yt = {},
            Xt = {};

        function Zt(e) {
            return He.call(Xt, e) ? !0 : He.call(Yt, e) ? !1 : Jt.test(e) ? Xt[e] = !0 : (Yt[e] = !0, !1)
        }
        var j = !1;

        function Qt() {
            var e = j;
            return j = !1, e
        }

        function $t(e, t, n) {
            if (Zt(t)) {
                if (n === null) e.removeAttribute(t);
                else {
                    switch (typeof n) {
                        case `undefined`:
                        case `function`:
                        case `symbol`:
                            e.removeAttribute(t);
                            return;
                        case `boolean`:
                            var r = t.toLowerCase().slice(0, 5);
                            if (r !== `data-` && r !== `aria-`) {
                                e.removeAttribute(t);
                                return
                            }
                    }
                    e.setAttribute(t, n)
                }
            }
        }

        function en(e, t, n) {
            if (n === null) e.removeAttribute(t);
            else {
                switch (typeof n) {
                    case `undefined`:
                    case `function`:
                    case `symbol`:
                    case `boolean`:
                        e.removeAttribute(t);
                        return
                }
                e.setAttribute(t, n)
            }
        }

        function tn(e, t, n, r) {
            if (r === null) e.removeAttribute(n);
            else {
                switch (typeof r) {
                    case `undefined`:
                    case `function`:
                    case `symbol`:
                    case `boolean`:
                        e.removeAttribute(n);
                        return
                }
                e.setAttributeNS(t, n, r)
            }
        }

        function nn(e) {
            switch (typeof e) {
                case `bigint`:
                case `boolean`:
                case `number`:
                case `string`:
                case `undefined`:
                case `object`:
                    return e;
                default:
                    return ``
            }
        }

        function rn(e) {
            var t = e.type;
            return (e = e.nodeName) && e.toLowerCase() === `input` && (t === `checkbox` || t === `radio`)
        }

        function an(e, t, n) {
            var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
            if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == `function` && typeof r.set == `function`) {
                var i = r.get,
                    a = r.set;
                return Object.defineProperty(e, t, {
                    configurable: !0,
                    get: function() {
                        return i.call(this)
                    },
                    set: function(e) {
                        n = `` + e, a.call(this, e)
                    }
                }), Object.defineProperty(e, t, {
                    enumerable: r.enumerable
                }), {
                    getValue: function() {
                        return n
                    },
                    setValue: function(e) {
                        n = `` + e
                    },
                    stopTracking: function() {
                        e._valueTracker = null, delete e[t]
                    }
                }
            }
        }

        function on(e) {
            if (!e._valueTracker) {
                var t = rn(e) ? `checked` : `value`;
                e._valueTracker = an(e, t, `` + e[t])
            }
        }

        function sn(e) {
            if (!e) return !1;
            var t = e._valueTracker;
            if (!t) return !0;
            var n = t.getValue(),
                r = ``;
            return e && (r = rn(e) ? e.checked ? `true` : `false` : e.value), e = r, e !== n && (t.setValue(e), !0)
        }
        var cn = /[\n"\\]/g;

        function ln(e) {
            return e.replace(cn, function(e) {
                return `\\` + e.charCodeAt(0).toString(16) + ` `
            })
        }

        function un(e, t, n, r, i, a, o, s) {
            e.name = ``, o != null && typeof o != `function` && typeof o != `symbol` && typeof o != `boolean` ? e.type = o : e.removeAttribute(`type`), t == null ? o !== `submit` && o !== `reset` || e.removeAttribute(`value`) : o === `number` ? (t === 0 && e.value === `` || e.value != t) && (e.value = `` + nn(t)) : e.value !== `` + nn(t) && (e.value = `` + nn(t)), t == null ? n == null ? r != null && e.removeAttribute(`value`) : fn(e, nn(n)) : o === `number` && e.value == t ? fn(e, nn(e.value)) : fn(e, nn(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != `function` && typeof i != `symbol`), s != null && typeof s != `function` && typeof s != `symbol` && typeof s != `boolean` ? e.name = `` + nn(s) : e.removeAttribute(`name`)
        }

        function dn(e, t, n, r, i, a, o, s) {
            if (a != null && typeof a != `function` && typeof a != `symbol` && typeof a != `boolean` && (e.type = a), t != null || n != null) {
                if (!(a !== `submit` && a !== `reset` || t != null)) {
                    on(e);
                    return
                }
                n = n == null ? `` : `` + nn(n), t = t == null ? n : `` + nn(t), s || t === e.value || (e.value = t), e.defaultValue = t
            }
            r ??= i, r = typeof r != `function` && typeof r != `symbol` && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != `function` && typeof o != `symbol` && typeof o != `boolean` && (e.name = o), on(e)
        }

        function fn(e, t) {
            e.defaultValue !== `` + t && (e.defaultValue = `` + t)
        }

        function pn(e, t, n, r) {
            if (e = e.options, t) {
                t = {};
                for (var i = 0; i < n.length; i++) t[`$` + n[i]] = !0;
                for (n = 0; n < e.length; n++) i = t.hasOwnProperty(`$` + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0)
            } else {
                for (n = `` + nn(n), t = null, i = 0; i < e.length; i++) {
                    if (e[i].value === n) {
                        e[i].selected = !0, r && (e[i].defaultSelected = !0);
                        return
                    }
                    t !== null || e[i].disabled || (t = e[i])
                }
                t !== null && (t.selected = !0)
            }
        }

        function mn(e, t, n) {
            t != null && (t = `` + nn(t), t !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? `` : `` + nn(n)
        }

        function hn(e, t, n, r) {
            if (t == null) {
                if (r != null) {
                    if (n != null) throw Error(i(92));
                    if (xe(r)) {
                        if (1 < r.length) throw Error(i(93));
                        r = r[0]
                    }
                    n = r
                }
                n ??= ``, t = n
            }
            n = nn(t), e.defaultValue = n, r = e.textContent, r === n && r !== `` && r !== null && (e.value = r), on(e)
        }

        function gn(e, t) {
            if (t) {
                var n = e.firstChild;
                if (n && n === e.lastChild && n.nodeType === 3) {
                    n.nodeValue = t;
                    return
                }
            }
            e.textContent = t
        }
        var _n = new Set(`animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp`.split(` `));

        function vn(e, t, n) {
            var r = t.indexOf(`--`) === 0;
            n == null || typeof n == `boolean` || n === `` ? r ? e.setProperty(t, ``) : t === `float` ? e.cssFloat = `` : e[t] = `` : r ? e.setProperty(t, n) : typeof n != `number` || n === 0 || _n.has(t) ? t === `float` ? e.cssFloat = n : e[t] = (`` + n).trim() : e[t] = n + `px`
        }

        function yn(e, t, n) {
            if (t != null && typeof t != `object`) throw Error(i(62));
            if (e = e.style, n != null) {
                for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf(`--`) === 0 ? e.setProperty(r, ``) : r === `float` ? e.cssFloat = `` : e[r] = ``, j = !0);
                for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (vn(e, a, r), j = !0)
            } else
                for (var o in t) t.hasOwnProperty(o) && vn(e, o, t[o])
        }

        function bn(e) {
            if (e.indexOf(`-`) === -1) return !1;
            switch (e) {
                case `annotation-xml`:
                case `color-profile`:
                case `font-face`:
                case `font-face-src`:
                case `font-face-uri`:
                case `font-face-format`:
                case `font-face-name`:
                case `missing-glyph`:
                    return !1;
                default:
                    return !0
            }
        }
        var xn = new Map([
                [`acceptCharset`, `accept-charset`],
                [`htmlFor`, `for`],
                [`httpEquiv`, `http-equiv`],
                [`crossOrigin`, `crossorigin`],
                [`accentHeight`, `accent-height`],
                [`alignmentBaseline`, `alignment-baseline`],
                [`arabicForm`, `arabic-form`],
                [`baselineShift`, `baseline-shift`],
                [`capHeight`, `cap-height`],
                [`clipPath`, `clip-path`],
                [`clipRule`, `clip-rule`],
                [`colorInterpolation`, `color-interpolation`],
                [`colorInterpolationFilters`, `color-interpolation-filters`],
                [`colorProfile`, `color-profile`],
                [`colorRendering`, `color-rendering`],
                [`dominantBaseline`, `dominant-baseline`],
                [`enableBackground`, `enable-background`],
                [`fillOpacity`, `fill-opacity`],
                [`fillRule`, `fill-rule`],
                [`floodColor`, `flood-color`],
                [`floodOpacity`, `flood-opacity`],
                [`fontFamily`, `font-family`],
                [`fontSize`, `font-size`],
                [`fontSizeAdjust`, `font-size-adjust`],
                [`fontStretch`, `font-stretch`],
                [`fontStyle`, `font-style`],
                [`fontVariant`, `font-variant`],
                [`fontWeight`, `font-weight`],
                [`glyphName`, `glyph-name`],
                [`glyphOrientationHorizontal`, `glyph-orientation-horizontal`],
                [`glyphOrientationVertical`, `glyph-orientation-vertical`],
                [`horizAdvX`, `horiz-adv-x`],
                [`horizOriginX`, `horiz-origin-x`],
                [`imageRendering`, `image-rendering`],
                [`letterSpacing`, `letter-spacing`],
                [`lightingColor`, `lighting-color`],
                [`markerEnd`, `marker-end`],
                [`markerMid`, `marker-mid`],
                [`markerStart`, `marker-start`],
                [`maskType`, `mask-type`],
                [`overlinePosition`, `overline-position`],
                [`overlineThickness`, `overline-thickness`],
                [`paintOrder`, `paint-order`],
                [`panose-1`, `panose-1`],
                [`pointerEvents`, `pointer-events`],
                [`renderingIntent`, `rendering-intent`],
                [`shapeRendering`, `shape-rendering`],
                [`stopColor`, `stop-color`],
                [`stopOpacity`, `stop-opacity`],
                [`strikethroughPosition`, `strikethrough-position`],
                [`strikethroughThickness`, `strikethrough-thickness`],
                [`strokeDasharray`, `stroke-dasharray`],
                [`strokeDashoffset`, `stroke-dashoffset`],
                [`strokeLinecap`, `stroke-linecap`],
                [`strokeLinejoin`, `stroke-linejoin`],
                [`strokeMiterlimit`, `stroke-miterlimit`],
                [`strokeOpacity`, `stroke-opacity`],
                [`strokeWidth`, `stroke-width`],
                [`textAnchor`, `text-anchor`],
                [`textDecoration`, `text-decoration`],
                [`textRendering`, `text-rendering`],
                [`transformOrigin`, `transform-origin`],
                [`underlinePosition`, `underline-position`],
                [`underlineThickness`, `underline-thickness`],
                [`unicodeBidi`, `unicode-bidi`],
                [`unicodeRange`, `unicode-range`],
                [`unitsPerEm`, `units-per-em`],
                [`vAlphabetic`, `v-alphabetic`],
                [`vHanging`, `v-hanging`],
                [`vIdeographic`, `v-ideographic`],
                [`vMathematical`, `v-mathematical`],
                [`vectorEffect`, `vector-effect`],
                [`vertAdvY`, `vert-adv-y`],
                [`vertOriginX`, `vert-origin-x`],
                [`vertOriginY`, `vert-origin-y`],
                [`wordSpacing`, `word-spacing`],
                [`writingMode`, `writing-mode`],
                [`xmlnsXlink`, `xmlns:xlink`],
                [`xHeight`, `x-height`]
            ]),
            M = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;

        function Sn(e) {
            return M.test(`` + e) ? `javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')` : e
        }

        function Cn() {}
        var wn = null;

        function Tn(e) {
            return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e
        }
        var En = null,
            Dn = null;

        function On(e) {
            var t = zt(e);
            if (t && (e = t.stateNode)) {
                var n = e[jt] || null;
                switch (e = t.stateNode, t.type) {
                    case `input`:
                        if (un(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === `radio` && t != null) {
                            for (n = e; n.parentNode;) n = n.parentNode;
                            for (n = n.querySelectorAll(`input[name="` + ln(`` + t) + `"][type="radio"]`), t = 0; t < n.length; t++) {
                                var r = n[t];
                                if (r !== e && r.form === e.form) {
                                    var a = r[jt] || null;
                                    if (!a) throw Error(i(90));
                                    un(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name)
                                }
                            }
                            for (t = 0; t < n.length; t++) r = n[t], r.form === e.form && sn(r)
                        }
                        break;
                    case `textarea`:
                        mn(e, n.value, n.defaultValue);
                        break;
                    case `select`:
                        t = n.value, t != null && pn(e, !!n.multiple, t, !1)
                }
            }
        }
        var kn = !1;

        function An(e, t, n) {
            if (kn) return e(t, n);
            kn = !0;
            try {
                return e(t)
            } finally {
                if (kn = !1, (En !== null || Dn !== null) && (zd(), En && (t = En, e = Dn, Dn = En = null, On(t), e)))
                    for (t = 0; t < e.length; t++) On(e[t])
            }
        }

        function jn(e, t) {
            var n = e.stateNode;
            if (n === null) return null;
            var r = n[jt] || null;
            if (r === null) return null;
            switch (n = r[t], t) {
                case `onClick`:
                case `onClickCapture`:
                case `onDoubleClick`:
                case `onDoubleClickCapture`:
                case `onMouseDown`:
                case `onMouseDownCapture`:
                case `onMouseMove`:
                case `onMouseMoveCapture`:
                case `onMouseUp`:
                case `onMouseUpCapture`:
                case `onMouseEnter`:
                    (r = !r.disabled) || (e = e.type, r = e !== `button` && e !== `input` && e !== `select` && e !== `textarea`), e = !r;
                    break;
                default:
                    e = !1
            }
            if (e) return null;
            if (n && typeof n != `function`) throw Error(i(231, t, typeof n));
            return n
        }
        var Mn = typeof window < `u` && window.document !== void 0 && window.document.createElement !== void 0,
            Nn = !1;
        if (Mn) try {
            var Pn = {};
            Object.defineProperty(Pn, "passive", {
                get: function() {
                    Nn = !0
                }
            }), window.addEventListener(`test`, Pn, Pn), window.removeEventListener(`test`, Pn, Pn)
        } catch {
            Nn = !1
        }
        var Fn = null,
            In = null,
            Ln = null;

        function Rn() {
            if (Ln) return Ln;
            var e, t = In,
                n = t.length,
                r, i = `value` in Fn ? Fn.value : Fn.textContent,
                a = i.length;
            for (e = 0; e < n && t[e] === i[e]; e++);
            var o = n - e;
            for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
            return Ln = i.slice(e, 1 < r ? 1 - r : void 0)
        }

        function zn(e) {
            var t = e.keyCode;
            return `charCode` in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0
        }

        function Bn() {
            return !0
        }

        function Vn() {
            return !1
        }

        function Hn(e) {
            function t(t, n, r, i, a) {
                for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
                return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? Bn : Vn, this.isPropagationStopped = Vn, this
            }
            return C(t.prototype, {
                preventDefault: function() {
                    this.defaultPrevented = !0;
                    var e = this.nativeEvent;
                    e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != `unknown` && (e.returnValue = !1), this.isDefaultPrevented = Bn)
                },
                stopPropagation: function() {
                    var e = this.nativeEvent;
                    e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != `unknown` && (e.cancelBubble = !0), this.isPropagationStopped = Bn)
                },
                persist: function() {},
                isPersistent: Bn
            }), t
        }
        var Un = {
                eventPhase: 0,
                bubbles: 0,
                cancelable: 0,
                timeStamp: function(e) {
                    return e.timeStamp || Date.now()
                },
                defaultPrevented: 0,
                isTrusted: 0
            },
            Wn = Hn(Un),
            Gn = C({}, Un, {
                view: 0,
                detail: 0
            }),
            Kn = Hn(Gn),
            qn, Jn, Yn, Xn = C({}, Gn, {
                screenX: 0,
                screenY: 0,
                clientX: 0,
                clientY: 0,
                pageX: 0,
                pageY: 0,
                ctrlKey: 0,
                shiftKey: 0,
                altKey: 0,
                metaKey: 0,
                getModifierState: sr,
                button: 0,
                buttons: 0,
                relatedTarget: function(e) {
                    return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget
                },
                movementX: function(e) {
                    return `movementX` in e ? e.movementX : (e !== Yn && (Yn && e.type === `mousemove` ? (qn = e.screenX - Yn.screenX, Jn = e.screenY - Yn.screenY) : Jn = qn = 0, Yn = e), qn)
                },
                movementY: function(e) {
                    return `movementY` in e ? e.movementY : Jn
                }
            }),
            Zn = Hn(Xn),
            Qn = Hn(C({}, Xn, {
                dataTransfer: 0
            })),
            $n = Hn(C({}, Gn, {
                relatedTarget: 0
            })),
            er = Hn(C({}, Un, {
                animationName: 0,
                elapsedTime: 0,
                pseudoElement: 0
            })),
            tr = Hn(C({}, Un, {
                clipboardData: function(e) {
                    return `clipboardData` in e ? e.clipboardData : window.clipboardData
                }
            })),
            nr = Hn(C({}, Un, {
                data: 0
            })),
            rr = {
                Esc: `Escape`,
                Spacebar: ` `,
                Left: `ArrowLeft`,
                Up: `ArrowUp`,
                Right: `ArrowRight`,
                Down: `ArrowDown`,
                Del: `Delete`,
                Win: `OS`,
                Menu: `ContextMenu`,
                Apps: `ContextMenu`,
                Scroll: `ScrollLock`,
                MozPrintableKey: `Unidentified`
            },
            ir = {
                8: `Backspace`,
                9: `Tab`,
                12: `Clear`,
                13: `Enter`,
                16: `Shift`,
                17: `Control`,
                18: `Alt`,
                19: `Pause`,
                20: `CapsLock`,
                27: `Escape`,
                32: ` `,
                33: `PageUp`,
                34: `PageDown`,
                35: `End`,
                36: `Home`,
                37: `ArrowLeft`,
                38: `ArrowUp`,
                39: `ArrowRight`,
                40: `ArrowDown`,
                45: `Insert`,
                46: `Delete`,
                112: `F1`,
                113: `F2`,
                114: `F3`,
                115: `F4`,
                116: `F5`,
                117: `F6`,
                118: `F7`,
                119: `F8`,
                120: `F9`,
                121: `F10`,
                122: `F11`,
                123: `F12`,
                144: `NumLock`,
                145: `ScrollLock`,
                224: `Meta`
            },
            ar = {
                Alt: `altKey`,
                Control: `ctrlKey`,
                Meta: `metaKey`,
                Shift: `shiftKey`
            };

        function or(e) {
            var t = this.nativeEvent;
            return t.getModifierState ? t.getModifierState(e) : (e = ar[e]) ? !!t[e] : !1
        }

        function sr() {
            return or
        }
        var cr = Hn(C({}, Gn, {
                key: function(e) {
                    if (e.key) {
                        var t = rr[e.key] || e.key;
                        if (t !== `Unidentified`) return t
                    }
                    return e.type === `keypress` ? (e = zn(e), e === 13 ? `Enter` : String.fromCharCode(e)) : e.type === `keydown` || e.type === `keyup` ? ir[e.keyCode] || `Unidentified` : ``
                },
                code: 0,
                location: 0,
                ctrlKey: 0,
                shiftKey: 0,
                altKey: 0,
                metaKey: 0,
                repeat: 0,
                locale: 0,
                getModifierState: sr,
                charCode: function(e) {
                    return e.type === `keypress` ? zn(e) : 0
                },
                keyCode: function(e) {
                    return e.type === `keydown` || e.type === `keyup` ? e.keyCode : 0
                },
                which: function(e) {
                    return e.type === `keypress` ? zn(e) : e.type === `keydown` || e.type === `keyup` ? e.keyCode : 0
                }
            })),
            lr = Hn(C({}, Xn, {
                pointerId: 0,
                width: 0,
                height: 0,
                pressure: 0,
                tangentialPressure: 0,
                tiltX: 0,
                tiltY: 0,
                twist: 0,
                pointerType: 0,
                isPrimary: 0
            })),
            ur = Hn(C({}, Un, {
                submitter: 0
            })),
            dr = Hn(C({}, Gn, {
                touches: 0,
                targetTouches: 0,
                changedTouches: 0,
                altKey: 0,
                metaKey: 0,
                ctrlKey: 0,
                shiftKey: 0,
                getModifierState: sr
            })),
            fr = Hn(C({}, Un, {
                propertyName: 0,
                elapsedTime: 0,
                pseudoElement: 0
            })),
            pr = Hn(C({}, Xn, {
                deltaX: function(e) {
                    return `deltaX` in e ? e.deltaX : `wheelDeltaX` in e ? -e.wheelDeltaX : 0
                },
                deltaY: function(e) {
                    return `deltaY` in e ? e.deltaY : `wheelDeltaY` in e ? -e.wheelDeltaY : `wheelDelta` in e ? -e.wheelDelta : 0
                },
                deltaZ: 0,
                deltaMode: 0
            })),
            mr = Hn(C({}, Un, {
                newState: 0,
                oldState: 0,
                source: 0
            })),
            hr = [9, 13, 27, 32],
            gr = Mn && `CompositionEvent` in window,
            _r = null;
        Mn && `documentMode` in document && (_r = document.documentMode);
        var vr = Mn && `TextEvent` in window && !_r,
            yr = Mn && (!gr || _r && 8 < _r && 11 >= _r),
            br = ` `,
            xr = !1;

        function Sr(e, t) {
            switch (e) {
                case `keyup`:
                    return hr.indexOf(t.keyCode) !== -1;
                case `keydown`:
                    return t.keyCode !== 229;
                case `keypress`:
                case `mousedown`:
                case `focusout`:
                    return !0;
                default:
                    return !1
            }
        }

        function Cr(e) {
            return e = e.detail, typeof e == `object` && `data` in e ? e.data : null
        }
        var wr = !1;

        function Tr(e, t) {
            switch (e) {
                case `compositionend`:
                    return Cr(t);
                case `keypress`:
                    return t.which === 32 ? (xr = !0, br) : null;
                case `textInput`:
                    return e = t.data, e === br && xr ? null : e;
                default:
                    return null
            }
        }

        function Er(e, t) {
            if (wr) return e === `compositionend` || !gr && Sr(e, t) ? (e = Rn(), Ln = In = Fn = null, wr = !1, e) : null;
            switch (e) {
                case `paste`:
                    return null;
                case `keypress`:
                    if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
                        if (t.char && 1 < t.char.length) return t.char;
                        if (t.which) return String.fromCharCode(t.which)
                    }
                    return null;
                case `compositionend`:
                    return yr && t.locale !== `ko` ? null : t.data;
                default:
                    return null
            }
        }
        var Dr = {
            color: !0,
            date: !0,
            datetime: !0,
            "datetime-local": !0,
            email: !0,
            month: !0,
            number: !0,
            password: !0,
            range: !0,
            search: !0,
            tel: !0,
            text: !0,
            time: !0,
            url: !0,
            week: !0
        };

        function Or(e) {
            var t = e && e.nodeName && e.nodeName.toLowerCase();
            return t === `input` ? !!Dr[e.type] : t === `textarea`
        }

        function kr(e, t, n, r) {
            En ? Dn ? Dn.push(r) : Dn = [r] : En = r, t = Jf(t, `onChange`), 0 < t.length && (n = new Wn(`onChange`, `change`, null, n, r), e.push({
                event: n,
                listeners: t
            }))
        }
        var Ar = null,
            jr = null;

        function Mr(e) {
            Vf(e, 0)
        }

        function Nr(e) {
            if (sn(Bt(e))) return e
        }

        function Pr(e, t) {
            if (e === `change`) return t
        }
        var Fr = !1;
        if (Mn) {
            var Ir;
            if (Mn) {
                var Lr = `oninput` in document;
                if (!Lr) {
                    var Rr = document.createElement(`div`);
                    Rr.setAttribute(`oninput`, `return;`), Lr = typeof Rr.oninput == `function`
                }
                Ir = Lr
            } else Ir = !1;
            Fr = Ir && (!document.documentMode || 9 < document.documentMode)
        }

        function zr() {
            Ar && (Ar.detachEvent(`onpropertychange`, Br), jr = Ar = null)
        }

        function Br(e) {
            if (e.propertyName === `value` && Nr(jr)) {
                var t = [];
                kr(t, jr, e, Tn(e)), An(Mr, t)
            }
        }

        function Vr(e, t, n) {
            e === `focusin` ? (zr(), Ar = t, jr = n, Ar.attachEvent(`onpropertychange`, Br)) : e === `focusout` && zr()
        }

        function Hr(e) {
            if (e === `selectionchange` || e === `keyup` || e === `keydown`) return Nr(jr)
        }

        function Ur(e, t) {
            if (e === `click`) return Nr(t)
        }

        function Wr(e, t) {
            if (e === `input` || e === `change`) return Nr(t)
        }

        function Gr(e, t) {
            return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t
        }
        var Kr = typeof Object.is == `function` ? Object.is : Gr;

        function qr(e, t) {
            if (Kr(e, t)) return !0;
            if (typeof e != `object` || !e || typeof t != `object` || !t) return !1;
            var n = Object.keys(e),
                r = Object.keys(t);
            if (n.length !== r.length) return !1;
            for (r = 0; r < n.length; r++) {
                var i = n[r];
                if (!He.call(t, i) || !Kr(e[i], t[i])) return !1
            }
            return !0
        }

        function Jr(e) {
            if (e ||= typeof document < `u` ? document : void 0, e === void 0) return null;
            try {
                return e.activeElement || e.body
            } catch {
                return e.body
            }
        }

        function Yr(e) {
            for (; e && e.firstChild;) e = e.firstChild;
            return e
        }

        function Xr(e, t) {
            var n = Yr(e);
            e = 0;
            for (var r; n;) {
                if (n.nodeType === 3) {
                    if (r = e + n.textContent.length, e <= t && r >= t) return {
                        node: n,
                        offset: t - e
                    };
                    e = r
                }
                e: {
                    for (; n;) {
                        if (n.nextSibling) {
                            n = n.nextSibling;
                            break e
                        }
                        n = n.parentNode
                    }
                    n = void 0
                }
                n = Yr(n)
            }
        }

        function Zr(e, t) {
            return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Zr(e, t.parentNode) : `contains` in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1
        }

        function Qr(e) {
            e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
            for (var t = Jr(e.document); t instanceof e.HTMLIFrameElement;) {
                try {
                    var n = typeof t.contentWindow.location.href == `string`
                } catch {
                    n = !1
                }
                if (n) e = t.contentWindow;
                else break;
                t = Jr(e.document)
            }
            return t
        }

        function $r(e) {
            var t = e && e.nodeName && e.nodeName.toLowerCase();
            return t && (t === `input` && (e.type === `text` || e.type === `search` || e.type === `tel` || e.type === `url` || e.type === `password`) || t === `textarea` || e.contentEditable === `true`)
        }
        var ei = Mn && `documentMode` in document && 11 >= document.documentMode,
            ti = null,
            ri = null,
            ai = null,
            oi = !1;

        function si(e, t, n) {
            var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
            oi || ti == null || ti !== Jr(r) || (r = ti, `selectionStart` in r && $r(r) ? r = {
                start: r.selectionStart,
                end: r.selectionEnd
            } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
                anchorNode: r.anchorNode,
                anchorOffset: r.anchorOffset,
                focusNode: r.focusNode,
                focusOffset: r.focusOffset
            }), ai && qr(ai, r) || (ai = r, r = Jf(ri, `onSelect`), 0 < r.length && (t = new Wn(`onSelect`, `select`, null, t, n), e.push({
                event: t,
                listeners: r
            }), t.target = ti)))
        }

        function ci(e, t) {
            var n = {};
            return n[e.toLowerCase()] = t.toLowerCase(), n[`Webkit` + e] = `webkit` + t, n[`Moz` + e] = `moz` + t, n
        }
        var li = {
                animationend: ci(`Animation`, `AnimationEnd`),
                animationiteration: ci(`Animation`, `AnimationIteration`),
                animationstart: ci(`Animation`, `AnimationStart`),
                transitionrun: ci(`Transition`, `TransitionRun`),
                transitionstart: ci(`Transition`, `TransitionStart`),
                transitioncancel: ci(`Transition`, `TransitionCancel`),
                transitionend: ci(`Transition`, `TransitionEnd`)
            },
            ui = {},
            di = {};
        Mn && (di = document.createElement(`div`).style, `AnimationEvent` in window || (delete li.animationend.animation, delete li.animationiteration.animation, delete li.animationstart.animation), `TransitionEvent` in window || delete li.transitionend.transition);

        function fi(e) {
            if (ui[e]) return ui[e];
            if (!li[e]) return e;
            var t = li[e],
                n;
            for (n in t)
                if (t.hasOwnProperty(n) && n in di) return ui[e] = t[n];
            return e
        }
        var N = fi(`animationend`),
            pi = fi(`animationiteration`),
            mi = fi(`animationstart`),
            hi = fi(`transitionrun`),
            gi = fi(`transitionstart`),
            _i = fi(`transitioncancel`),
            vi = fi(`transitionend`),
            yi = new Map,
            bi = `abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel`.split(` `);
        bi.push(`scrollEnd`);

        function xi(e, t) {
            yi.set(e, t), Kt(t, [e])
        }
        var Si = 0;

        function Ci(e, t) {
            if (e.name != null && e.name !== `auto`) return e.name;
            if (t.autoName !== null) return t.autoName;
            e = bd.identifierPrefix;
            var n = Si++;
            return e = `_` + e + `t_` + n.toString(32) + `_`, t.autoName = e
        }

        function wi(e) {
            if (e == null || typeof e == `string`) return e;
            var t = null,
                n = Od;
            if (n !== null)
                for (var r = 0; r < n.length; r++) {
                    var i = e[n[r]];
                    if (i != null) {
                        if (i === `none`) return `none`;
                        t = t == null ? i : t + (` ` + i)
                    }
                }
            return t ?? e.default
        }

        function Ti(e, t) {
            return e = wi(e), t = wi(t), t == null ? e === `auto` ? null : e : t === `auto` ? null : t
        }
        var Ei = typeof reportError == `function` ? reportError : function(e) {
                if (typeof window == `object` && typeof window.ErrorEvent == `function`) {
                    var t = new window.ErrorEvent(`error`, {
                        bubbles: !0,
                        cancelable: !0,
                        message: typeof e == `object` && e && typeof e.message == `string` ? String(e.message) : String(e),
                        error: e
                    });
                    if (!window.dispatchEvent(t)) return
                } else if (typeof process == `object` && typeof process.emit == `function`) {
                    process.emit(`uncaughtException`, e);
                    return
                }
                console.error(e)
            },
            Di = [],
            Oi = 0,
            ki = 0;

        function Ai() {
            for (var e = Oi, t = ki = Oi = 0; t < e;) {
                var n = Di[t];
                Di[t++] = null;
                var r = Di[t];
                Di[t++] = null;
                var i = Di[t];
                Di[t++] = null;
                var a = Di[t];
                if (Di[t++] = null, r !== null && i !== null) {
                    var o = r.pending;
                    o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i
                }
                a !== 0 && Pi(n, i, a)
            }
        }

        function ji(e, t, n, r) {
            Di[Oi++] = e, Di[Oi++] = t, Di[Oi++] = n, Di[Oi++] = r, ki |= r, e.lanes |= r, e = e.alternate, e !== null && (e.lanes |= r)
        }

        function Mi(e, t, n, r) {
            return ji(e, t, n, r), Fi(e)
        }

        function Ni(e, t) {
            return ji(e, null, null, t), Fi(e)
        }

        function Pi(e, t, n) {
            e.lanes |= n;
            var r = e.alternate;
            r !== null && (r.lanes |= n);
            for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, r = a.alternate, r !== null && (r.childLanes |= n), a.tag === 22 && (e = a.stateNode, e === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
            return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - at(n), e = a.hiddenUpdates, r = e[i], r === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null
        }

        function Fi(e) {
            if (50 < kd) throw kd = 0, Ad = null, Error(i(185));
            for (var t = e.return; t !== null;) e = t, t = e.return;
            return e.tag === 3 ? e.stateNode : null
        }
        var Ii = {};

        function Li(e, t, n, r) {
            this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null
        }

        function Ri(e, t, n, r) {
            return new Li(e, t, n, r)
        }

        function zi(e) {
            return e = e.prototype, !(!e || !e.isReactComponent)
        }

        function Bi(e, t) {
            var n = e.alternate;
            return n === null ? (n = Ri(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
                lanes: t.lanes,
                firstContext: t.firstContext
            }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n
        }

        function Vi(e, t) {
            e.flags &= 0x47f00002;
            var n = e.alternate;
            return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
                lanes: t.lanes,
                firstContext: t.firstContext
            }), e
        }

        function Hi(e, t, n, r, a, o) {
            var s = 0;
            if (r = e, typeof r == `function`) zi(r) && (s = 1);
            else if (typeof r == `string`) s = qm(e, n, De.current) ? 26 : e === `html` || e === `head` || e === `body` ? 27 : 5;
            else e: switch (r) {
                case fe:
                    return e = Ri(31, n, t, a), e.elementType = fe, e.lanes = o, e;
                case ne:
                    return Ui(n.children, a, o, t);
                case re:
                    s = 8, a |= 24;
                    break;
                case ie:
                    return e = Ri(12, n, t, a | 2), e.elementType = ie, e.lanes = o, e;
                case ce:
                    return e = Ri(13, n, t, a), e.elementType = ce, e.lanes = o, e;
                case le:
                    return e = Ri(19, n, t, a), e.elementType = le, e.lanes = o, e;
                case pe:
                case he:
                    return e = a | 32, e = Ri(30, n, t, e), e.elementType = he, e.lanes = o, e.stateNode = {
                        autoName: null,
                        paired: null,
                        clones: null,
                        ref: null
                    }, e;
                default:
                    if (typeof r == `object` && r) switch (r.$$typeof) {
                        case oe:
                            s = 10;
                            break e;
                        case ae:
                            s = 9;
                            break e;
                        case se:
                            s = 11;
                            break e;
                        case ue:
                            s = 14;
                            break e;
                        case de:
                            s = 16, r = null;
                            break e
                    }
                    s = 29, n = Error(i(130, e === null ? `null` : typeof e, ``)), r = null
            }
            return t = Ri(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t
        }

        function Ui(e, t, n, r) {
            return e = Ri(7, e, r, t), e.lanes = n, e
        }

        function Wi(e, t, n) {
            return e = Ri(6, e, null, t), e.lanes = n, e
        }

        function Gi(e) {
            var t = Ri(18, null, null, 0);
            return t.stateNode = e, t
        }

        function Ki(e, t, n) {
            return t = Ri(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
                containerInfo: e.containerInfo,
                pendingChildren: null,
                implementation: e.implementation
            }, t
        }
        var qi = new WeakMap;

        function P(e, t) {
            if (typeof e == `object` && e) {
                var n = qi.get(e);
                return n === void 0 ? (t = {
                    value: e,
                    source: t,
                    stack: Ve(t)
                }, qi.set(e, t), t) : n
            }
            return {
                value: e,
                source: t,
                stack: Ve(t)
            }
        }
        var Ji = [],
            Yi = 0,
            Xi = null,
            Zi = 0,
            Qi = [],
            $i = 0,
            ea = null,
            ta = 1,
            na = ``;

        function ra(e, t) {
            Ji[Yi++] = Zi, Ji[Yi++] = Xi, Xi = e, Zi = t
        }

        function ia(e, t, n) {
            Qi[$i++] = ta, Qi[$i++] = na, Qi[$i++] = ea, ea = e;
            var r = ta;
            e = na;
            var i = 32 - at(r) - 1;
            r &= ~(1 << i), n += 1;
            var a = 32 - at(t) + i;
            if (30 < a) {
                var o = i - i % 5;
                a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, ta = 1 << 32 - at(t) + i | n << i | r, na = a + e
            } else ta = 1 << a | n << i | r, na = e
        }

        function aa(e) {
            e.return !== null && (ra(e, 1), ia(e, 1, 0))
        }

        function oa(e) {
            for (; e === Xi;) Xi = Ji[--Yi], Ji[Yi] = null, Zi = Ji[--Yi], Ji[Yi] = null;
            for (; e === ea;) ea = Qi[--$i], Qi[$i] = null, na = Qi[--$i], Qi[$i] = null, ta = Qi[--$i], Qi[$i] = null
        }

        function sa(e, t) {
            Qi[$i++] = ta, Qi[$i++] = na, Qi[$i++] = ea, ta = t.id, na = t.overflow, ea = e
        }
        var ca = null,
            F = null,
            I = !1,
            la = null,
            ua = !1,
            da = Error(i(519));

        function fa(e) {
            throw va(P(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? `text` : `HTML`, ``)), e)), da
        }

        function pa(e) {
            var t = e.stateNode,
                n = e.type,
                r = e.memoizedProps;
            switch (t[At] = e, t[jt] = r, n) {
                case `dialog`:
                    Q(`cancel`, t), Q(`close`, t);
                    break;
                case `iframe`:
                case `object`:
                case `embed`:
                    Q(`load`, t);
                    break;
                case `video`:
                case `audio`:
                    for (n = 0; n < zf.length; n++) Q(zf[n], t);
                    break;
                case `source`:
                    Q(`error`, t);
                    break;
                case `img`:
                case `image`:
                case `link`:
                    Q(`error`, t), Q(`load`, t);
                    break;
                case `details`:
                    Q(`toggle`, t);
                    break;
                case `input`:
                    Q(`invalid`, t), dn(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
                    break;
                case `select`:
                    Q(`invalid`, t);
                    break;
                case `textarea`:
                    Q(`invalid`, t), hn(t, r.value, r.defaultValue, r.children)
            }
            n = r.children, typeof n != `string` && typeof n != `number` && typeof n != `bigint` || t.textContent === `` + n || !0 === r.suppressHydrationWarning || ep(t.textContent, n) ? (r.popover != null && (Q(`beforetoggle`, t), Q(`toggle`, t)), r.onScroll != null && Q(`scroll`, t), r.onScrollEnd != null && Q(`scrollend`, t), r.onClick != null && (t.onclick = Cn), t = !0) : t = !1, t || fa(e, !0)
        }

        function ma(e) {
            for (ca = e.return; ca;) switch (ca.tag) {
                case 5:
                case 31:
                case 13:
                    ua = !1;
                    return;
                case 27:
                case 3:
                    ua = !0;
                    return;
                default:
                    ca = ca.return
            }
        }

        function ha(e) {
            if (e !== ca) return !1;
            if (!I) return ma(e), I = !0, !1;
            var t = e.tag,
                n;
            if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === `form` || n === `button` || pp(e.type, e.memoizedProps)), n = !n), n && F && fa(e), ma(e), t === 13) {
                if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
                F = dm(e)
            } else if (t === 31) {
                if (e = e.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(317));
                F = dm(e)
            } else t === 27 ? (t = F, Sp(e.type) ? (e = um, um = null, F = e) : F = t) : F = ca ? lm(e.stateNode.nextSibling) : null;
            return !0
        }

        function ga() {
            F = ca = null, I = !1
        }

        function _a() {
            var e = la;
            return e !== null && (pd === null ? pd = e : pd.push.apply(pd, e), la = null), e
        }

        function va(e) {
            la === null ? la = [e] : la.push(e)
        }
        var ya = Te(null),
            ba = null,
            xa = null;

        function Sa(e, t, n) {
            O(ya, t._currentValue), t._currentValue = n
        }

        function Ca(e) {
            e._currentValue = ya.current, Ee(ya)
        }

        function wa(e, t, n) {
            for (; e !== null;) {
                var r = e.alternate;
                if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
                e = e.return
            }
        }

        function Ta(e, t, n, r) {
            var a = e.child;
            for (a !== null && (a.return = e); a !== null;) {
                var o = a.dependencies;
                if (o !== null) {
                    var s = a.child;
                    o = o.firstContext;
                    e: for (; o !== null;) {
                        var c = o;
                        o = a;
                        for (var l = 0; l < t.length; l++)
                            if (c.context === t[l]) {
                                o.lanes |= n, c = o.alternate, c !== null && (c.lanes |= n), wa(o.return, n, e), r || (s = null);
                                break e
                            }
                        o = c.next
                    }
                } else if (a.tag === 18) {
                    if (s = a.return, s === null) throw Error(i(341));
                    s.lanes |= n, o = s.alternate, o !== null && (o.lanes |= n), wa(s, n, e), s = null
                } else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, s = a.alternate, s !== null && (s.lanes |= n), wa(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
                if (s !== null) s.return = a;
                else
                    for (s = a; s !== null;) {
                        if (s === e) {
                            s = null;
                            break
                        }
                        if (a = s.sibling, a !== null) {
                            a.return = s.return, s = a;
                            break
                        }
                        s = s.return
                    }
                a = s
            }
        }

        function Ea(e, t, n, r) {
            e = null;
            for (var a = t, o = !1; a !== null;) {
                if (!o) {
                    if (a.flags & 524288) o = !0;
                    else if (a.flags & 262144) break
                }
                if (a.tag === 10) {
                    var s = a.alternate;
                    if (s === null) throw Error(i(387));
                    if (s = s.memoizedProps, s !== null) {
                        var c = a.type;
                        Kr(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c))
                    }
                } else if (a === Ae.current) {
                    if (s = a.alternate, s === null) throw Error(i(387));
                    s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [sh] : e.push(sh))
                }
                a = a.return
            }
            return e !== null && Ta(t, e, n, r), t.flags |= 262144, e !== null
        }

        function Da(e) {
            for (e = e.firstContext; e !== null;) {
                if (!Kr(e.context._currentValue, e.memoizedValue)) return !0;
                e = e.next
            }
            return !1
        }

        function Oa(e) {
            ba = e, xa = null, e = e.dependencies, e !== null && (e.firstContext = null)
        }

        function ka(e) {
            return ja(ba, e)
        }

        function Aa(e, t) {
            return ba === null && Oa(e), ja(e, t)
        }

        function ja(e, t) {
            var n = t._currentValue;
            if (t = {
                    context: t,
                    memoizedValue: n,
                    next: null
                }, xa === null) {
                if (e === null) throw Error(i(308));
                xa = t, e.dependencies = {
                    lanes: 0,
                    firstContext: t
                }, e.flags |= 524288
            } else xa = xa.next = t;
            return n
        }
        var Ma = typeof AbortController < `u` ? AbortController : function() {
                var e = [],
                    t = this.signal = {
                        aborted: !1,
                        addEventListener: function(t, n) {
                            e.push(n)
                        }
                    };
                this.abort = function() {
                    t.aborted = !0, e.forEach(function(e) {
                        return e()
                    })
                }
            },
            Na = t.unstable_scheduleCallback,
            Pa = t.unstable_NormalPriority,
            Fa = {
                $$typeof: oe,
                Consumer: null,
                Provider: null,
                _currentValue: null,
                _currentValue2: null,
                _threadCount: 0
            };

        function Ia() {
            return {
                controller: new Ma,
                data: new Map,
                refCount: 0
            }
        }

        function La(e) {
            e.refCount--, e.refCount === 0 && Na(Pa, function() {
                e.controller.abort()
            })
        }

        function Ra(e, t) {
            if (e.pendingLanes & 4194048) {
                var n = e.transitionTypes;
                for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
                    var r = t[e];
                    n.indexOf(r) === -1 && n.push(r)
                }
            }
        }
        var za = null;

        function Ba(e) {
            var t = e.transitionTypes;
            return e.transitionTypes = null, t
        }
        var Va = null,
            Ha = 0,
            Ua = 0,
            Wa = null;

        function Ga(e, t) {
            if (Va === null) {
                var n = Va = [];
                Ha = 0, Ua = Pf(), Wa = {
                    status: `pending`,
                    value: void 0,
                    then: function(e) {
                        n.push(e)
                    }
                }
            }
            return Ha++, t.then(Ka, Ka), t
        }

        function Ka() {
            if (--Ha === 0 && (za = null, Va !== null)) {
                Wa !== null && (Wa.status = `fulfilled`);
                var e = Va;
                Va = null, Ua = 0, Wa = null;
                for (var t = 0; t < e.length; t++)(0, e[t])()
            }
        }

        function qa(e, t) {
            var n = [],
                r = {
                    status: `pending`,
                    value: null,
                    reason: null,
                    then: function(e) {
                        n.push(e)
                    }
                };
            return e.then(function() {
                r.status = `fulfilled`, r.value = t;
                for (var e = 0; e < n.length; e++)(0, n[e])(t)
            }, function(e) {
                for (r.status = `rejected`, r.reason = e, e = 0; e < n.length; e++)(0, n[e])(void 0)
            }), r
        }
        var Ja = E.S;
        E.S = function(e, t) {
            if (gd = qe(), typeof t == `object` && t && typeof t.then == `function` && Ga(e, t), za !== null)
                for (var n = bf; n !== null;) Ra(n, za), n = n.next;
            if (n = e.types, n !== null) {
                for (var r = bf; r !== null;) Ra(r, n), r = r.next;
                if (Ua !== 0) {
                    r = za, r === null && (r = za = []);
                    for (var i = 0; i < n.length; i++) {
                        var a = n[i];
                        r.indexOf(a) === -1 && r.push(a)
                    }
                }
            }
            Ja !== null && Ja(e, t)
        };
        var Ya = Te(null);

        function Xa() {
            var e = Ya.current;
            return e === null ? G.pooledCache : e
        }

        function Za(e, t) {
            t === null ? O(Ya, Ya.current) : O(Ya, t.pool)
        }

        function Qa() {
            var e = Xa();
            return e === null ? null : {
                parent: Fa._currentValue,
                pool: e
            }
        }
        var $a = Error(i(460)),
            eo = Error(i(474)),
            to = Error(i(542)),
            no = {
                then: function() {}
            };

        function ro(e) {
            return e = e.status, e === `fulfilled` || e === `rejected`
        }

        function io(e, t, n) {
            switch (n = e[n], n === void 0 ? e.push(t) : n !== t && (t.then(Cn, Cn), t = n), t.status) {
                case `fulfilled`:
                    return t.value;
                case `rejected`:
                    throw e = t.reason, co(e), e === void 0 && !(`reason` in t) ? Error(i(600)) : e;
                default:
                    if (typeof t.status == `string`) t.then(Cn, Cn);
                    else {
                        if (e = G, e !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
                        e = t, e.status = `pending`, e.then(function(e) {
                            if (t.status === `pending`) {
                                var n = t;
                                n.status = `fulfilled`, n.value = e
                            }
                        }, function(e) {
                            if (t.status === `pending`) {
                                var n = t;
                                n.status = `rejected`, n.reason = e
                            }
                        })
                    }
                    switch (t.status) {
                        case `fulfilled`:
                            return t.value;
                        case `rejected`:
                            throw e = t.reason, co(e), e
                    }
                    throw oo = t, $a
            }
        }

        function ao(e) {
            try {
                return (0, e._init)(e._payload)
            } catch (e) {
                throw typeof e == `object` && e && typeof e.then == `function` ? (oo = e, $a) : e
            }
        }
        var oo = null;

        function so() {
            if (oo === null) throw Error(i(459));
            var e = oo;
            return oo = null, e
        }

        function co(e) {
            if (e === $a || e === to) throw Error(i(483))
        }
        var lo = null,
            uo = 0;

        function fo(e) {
            var t = uo;
            return uo += 1, lo === null && (lo = []), io(lo, e, t)
        }

        function po(e, t) {
            t = t.props.ref, e.ref = t === void 0 ? null : t
        }

        function mo(e, t) {
            throw t.$$typeof === w ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === `[object Object]` ? `object with keys {` + Object.keys(t).join(`, `) + `}` : e)))
        }

        function ho(e) {
            function t(t, n) {
                if (e) {
                    var r = t.deletions;
                    r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n)
                }
            }

            function n(n, r) {
                if (!e) return null;
                for (; r !== null;) t(n, r), r = r.sibling;
                return null
            }

            function r(e) {
                for (var t = new Map; e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
                return t
            }

            function a(e, t) {
                return e = Bi(e, t), e.index = 0, e.sibling = null, e
            }

            function o(t, n, r) {
                return t.index = r, e ? (r = t.alternate, r === null ? (t.flags |= 0x8000002, n) : (r = r.index, r < n ? (t.flags |= 2, n) : r)) : (t.flags |= 1048576, n)
            }

            function s(t) {
                return e && t.alternate === null && (t.flags |= 0x8000002), t
            }

            function c(e, t, n, r) {
                return t === null || t.tag !== 6 ? (t = Wi(n, e.mode, r), t.return = e, t) : (t = a(t, n), t.return = e, t)
            }

            function l(e, t, n, r) {
                var i = n.type;
                return i === ne ? (e = d(e, t, n.props.children, r, n.key), po(e, n), e) : t !== null && (t.elementType === i || typeof i == `object` && i && i.$$typeof === de && ao(i) === t.type) ? (t = a(t, n.props), po(t, n), t.return = e, t) : (t = Hi(n.type, n.key, n.props, null, e.mode, r), po(t, n), t.return = e, t)
            }

            function u(e, t, n, r) {
                return t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? (t = Ki(n, e.mode, r), t.return = e, t) : (t = a(t, n.children || []), t.return = e, t)
            }

            function d(e, t, n, r, i) {
                return t === null || t.tag !== 7 ? (t = Ui(n, e.mode, r, i), t.return = e, t) : (t = a(t, n), t.return = e, t)
            }

            function f(e, t, n) {
                if (typeof t == `string` && t !== `` || typeof t == `number` || typeof t == `bigint`) return t = Wi(`` + t, e.mode, n), t.return = e, t;
                if (typeof t == `object` && t) {
                    switch (t.$$typeof) {
                        case T:
                            return n = Hi(t.type, t.key, t.props, null, e.mode, n), po(n, t), n.return = e, n;
                        case te:
                            return t = Ki(t, e.mode, n), t.return = e, t;
                        case de:
                            return t = ao(t), f(e, t, n)
                    }
                    if (xe(t) || ve(t)) return t = Ui(t, e.mode, n, null), t.return = e, t;
                    if (typeof t.then == `function`) return f(e, fo(t), n);
                    if (t.$$typeof === oe) return f(e, Aa(e, t), n);
                    mo(e, t)
                }
                return null
            }

            function p(e, t, n, r) {
                var i = t === null ? null : t.key;
                if (typeof n == `string` && n !== `` || typeof n == `number` || typeof n == `bigint`) return i === null ? c(e, t, `` + n, r) : null;
                if (typeof n == `object` && n) {
                    switch (n.$$typeof) {
                        case T:
                            return n.key === i ? l(e, t, n, r) : null;
                        case te:
                            return n.key === i ? u(e, t, n, r) : null;
                        case de:
                            return n = ao(n), p(e, t, n, r)
                    }
                    if (xe(n) || ve(n)) return i === null ? d(e, t, n, r, null) : null;
                    if (typeof n.then == `function`) return p(e, t, fo(n), r);
                    if (n.$$typeof === oe) return p(e, t, Aa(e, n), r);
                    mo(e, n)
                }
                return null
            }

            function m(e, t, n, r, i) {
                if (typeof r == `string` && r !== `` || typeof r == `number` || typeof r == `bigint`) return e = e.get(n) || null, c(t, e, `` + r, i);
                if (typeof r == `object` && r) {
                    switch (r.$$typeof) {
                        case T:
                            return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
                        case te:
                            return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
                        case de:
                            return r = ao(r), m(e, t, n, r, i)
                    }
                    if (xe(r) || ve(r)) return e = e.get(n) || null, d(t, e, r, i, null);
                    if (typeof r.then == `function`) return m(e, t, n, fo(r), i);
                    if (r.$$typeof === oe) return m(e, t, n, Aa(t, r), i);
                    mo(t, r)
                }
                return null
            }

            function h(i, a, s, c) {
                for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
                    d.index > h ? (g = d, d = null) : g = d.sibling;
                    var _ = p(i, d, s[h], c);
                    if (_ === null) {
                        d === null && (d = g);
                        break
                    }
                    e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g
                }
                if (h === s.length) return n(i, d), I && ra(i, h), l;
                if (d === null) {
                    for (; h < s.length; h++) d = f(i, s[h], c), d !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
                    return I && ra(i, h), l
                }
                for (d = r(d); h < s.length; h++) g = m(d, i, h, s[h], c), g !== null && (e && (_ = g.alternate, _ !== null && d.delete(_.key === null ? h : _.key)), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
                return e && d.forEach(function(e) {
                    return t(i, e)
                }), I && ra(i, h), l
            }

            function g(a, s, c, l) {
                if (c == null) throw Error(i(151));
                for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
                    h.index > g ? (_ = h, h = null) : _ = h.sibling;
                    var y = p(a, h, v.value, l);
                    if (y === null) {
                        h === null && (h = _);
                        break
                    }
                    e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _
                }
                if (v.done) return n(a, h), I && ra(a, g), u;
                if (h === null) {
                    for (; !v.done; g++, v = c.next()) v = f(a, v.value, l), v !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
                    return I && ra(a, g), u
                }
                for (h = r(h); !v.done; g++, v = c.next()) v = m(h, a, g, v.value, l), v !== null && (e && (_ = v.alternate, _ !== null && h.delete(_.key === null ? g : _.key)), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
                return e && h.forEach(function(e) {
                    return t(a, e)
                }), I && ra(a, g), u
            }

            function _(e, r, o, c) {
                if (typeof o == `object` && o && o.type === ne && o.key === null && o.props.ref === void 0 && (o = o.props.children), typeof o == `object` && o) {
                    switch (o.$$typeof) {
                        case T:
                            e: {
                                for (var l = o.key; r !== null;) {
                                    if (r.key === l) {
                                        if (l = o.type, l === ne) {
                                            if (r.tag === 7) {
                                                n(e, r.sibling), c = a(r, o.props.children), po(c, o), c.return = e, e = c;
                                                break e
                                            }
                                        } else if (r.elementType === l || typeof l == `object` && l && l.$$typeof === de && ao(l) === r.type) {
                                            n(e, r.sibling), c = a(r, o.props), po(c, o), c.return = e, e = c;
                                            break e
                                        }
                                        n(e, r);
                                        break
                                    }
                                    t(e, r), r = r.sibling
                                }
                                o.type === ne ? (c = Ui(o.props.children, e.mode, c, o.key), po(c, o), c.return = e, e = c) : (c = Hi(o.type, o.key, o.props, null, e.mode, c), po(c, o), c.return = e, e = c)
                            }
                            return s(e);
                        case te:
                            e: {
                                for (l = o.key; r !== null;) {
                                    if (r.key === l) {
                                        if (r.tag === 4 && r.stateNode.containerInfo === o.containerInfo && r.stateNode.implementation === o.implementation) {
                                            n(e, r.sibling), c = a(r, o.children || []), c.return = e, e = c;
                                            break e
                                        }
                                        n(e, r);
                                        break
                                    }
                                    t(e, r), r = r.sibling
                                }
                                c = Ki(o, e.mode, c),
                                c.return = e,
                                e = c
                            }
                            return s(e);
                        case de:
                            return o = ao(o), _(e, r, o, c)
                    }
                    if (xe(o)) return h(e, r, o, c);
                    if (ve(o)) {
                        if (l = ve(o), typeof l != `function`) throw Error(i(150));
                        return o = l.call(o), g(e, r, o, c)
                    }
                    if (typeof o.then == `function`) return _(e, r, fo(o), c);
                    if (o.$$typeof === oe) return _(e, r, Aa(e, o), c);
                    mo(e, o)
                }
                return typeof o == `string` && o !== `` || typeof o == `number` || typeof o == `bigint` ? (o = `` + o, r !== null && r.tag === 6 ? (n(e, r.sibling), c = a(r, o), c.return = e, e = c) : (n(e, r), c = Wi(o, e.mode, c), c.return = e, e = c), s(e)) : n(e, r)
            }
            return function(e, t, n, r) {
                try {
                    uo = 0;
                    var i = _(e, t, n, r);
                    return lo = null, i
                } catch (t) {
                    if (t === $a || t === to) throw t;
                    var a = Ri(29, t, null, e.mode);
                    return a.lanes = r, a.return = e, a
                }
            }
        }
        var go = ho(!0),
            _o = ho(!1),
            vo = !1;

        function yo(e) {
            e.updateQueue = {
                baseState: e.memoizedState,
                firstBaseUpdate: null,
                lastBaseUpdate: null,
                shared: {
                    pending: null,
                    lanes: 0,
                    hiddenCallbacks: null
                },
                callbacks: null
            }
        }

        function bo(e, t) {
            e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
                baseState: e.baseState,
                firstBaseUpdate: e.firstBaseUpdate,
                lastBaseUpdate: e.lastBaseUpdate,
                shared: e.shared,
                callbacks: null
            })
        }

        function xo(e) {
            return {
                lane: e,
                tag: 0,
                payload: null,
                callback: null,
                next: null
            }
        }

        function So(e, t, n) {
            var r = e.updateQueue;
            if (r === null) return null;
            if (r = r.shared, W & 2) {
                var i = r.pending;
                return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Fi(e), Pi(e, null, n), t
            }
            return ji(e, r, t, n), Fi(e)
        }

        function Co(e, t, n) {
            if (t = t.updateQueue, t !== null && (t = t.shared, n & 4194048)) {
                var r = t.lanes;
                r &= e.pendingLanes, n |= r, t.lanes = n, St(e, n)
            }
        }

        function wo(e, t) {
            var n = e.updateQueue,
                r = e.alternate;
            if (r !== null && (r = r.updateQueue, n === r)) {
                var i = null,
                    a = null;
                if (n = n.firstBaseUpdate, n !== null) {
                    do {
                        var o = {
                            lane: n.lane,
                            tag: n.tag,
                            payload: n.payload,
                            callback: null,
                            next: null
                        };
                        a === null ? i = a = o : a = a.next = o, n = n.next
                    } while (n !== null);
                    a === null ? i = a = t : a = a.next = t
                } else i = a = t;
                n = {
                    baseState: r.baseState,
                    firstBaseUpdate: i,
                    lastBaseUpdate: a,
                    shared: r.shared,
                    callbacks: r.callbacks
                }, e.updateQueue = n
            } else e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t
        }
        var To = !1;

        function Eo() {
            if (To) {
                var e = Wa;
                if (e !== null) throw e
            }
        }

        function Do(e, t, n, r) {
            To = !1;
            var i = e.updateQueue;
            vo = !1;
            var a = i.firstBaseUpdate,
                o = i.lastBaseUpdate,
                s = i.shared.pending;
            if (s !== null) {
                i.shared.pending = null;
                var c = s,
                    l = c.next;
                c.next = null, o === null ? a = l : o.next = l, o = c;
                var u = e.alternate;
                u !== null && (u = u.updateQueue, s = u.lastBaseUpdate, s !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c))
            }
            if (a !== null) {
                var d = i.baseState;
                o = 0, u = l = c = null, s = a;
                do {
                    var f = s.lane & -536870913,
                        p = f !== s.lane;
                    if (p ? (q & f) === f : (r & f) === f) {
                        f !== 0 && f === Ua && (To = !0), u !== null && (u = u.next = {
                            lane: 0,
                            tag: s.tag,
                            payload: s.payload,
                            callback: null,
                            next: null
                        });
                        e: {
                            var m = e,
                                h = s;f = t;
                            var g = n;
                            switch (h.tag) {
                                case 1:
                                    if (m = h.payload, typeof m == `function`) {
                                        d = m.call(g, d, f);
                                        break e
                                    }
                                    d = m;
                                    break e;
                                case 3:
                                    m.flags = m.flags & -65537 | 128;
                                case 0:
                                    if (m = h.payload, f = typeof m == `function` ? m.call(g, d, f) : m, f == null) break e;
                                    d = C({}, d, f);
                                    break e;
                                case 2:
                                    vo = !0
                            }
                        }
                        f = s.callback, f !== null && (e.flags |= 64, p && (e.flags |= 8192), p = i.callbacks, p === null ? i.callbacks = [f] : p.push(f))
                    } else p = {
                        lane: f,
                        tag: s.tag,
                        payload: s.payload,
                        callback: s.callback,
                        next: null
                    }, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
                    if (s = s.next, s === null) {
                        if (s = i.shared.pending, s === null) break;
                        p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null
                    }
                } while (1);
                u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), sd |= o, e.lanes = o, e.memoizedState = d
            }
        }

        function Oo(e, t) {
            if (typeof e != `function`) throw Error(i(191, e));
            e.call(t)
        }

        function ko(e, t) {
            var n = e.callbacks;
            if (n !== null)
                for (e.callbacks = null, e = 0; e < n.length; e++) Oo(n[e], t)
        }
        var Ao = Te(null),
            jo = Te(0);

        function Mo(e, t) {
            e = od, O(jo, e), O(Ao, t), od = e | t.baseLanes
        }

        function No() {
            O(jo, od), O(Ao, Ao.current)
        }

        function Po() {
            od = jo.current, Ee(Ao), Ee(jo)
        }
        var Fo = Te(null),
            Io = null;

        function Lo(e) {
            var t = e.alternate;
            O(Ho, Ho.current & 1), O(Fo, e), Io === null && (t === null || Ao.current !== null || t.memoizedState !== null) && (Io = e)
        }

        function Ro(e) {
            O(Ho, Ho.current), O(Fo, e), Io === null && (Io = e)
        }

        function zo(e) {
            e.tag === 22 ? (O(Ho, Ho.current), O(Fo, e), Io === null && (Io = e)) : Bo()
        }

        function Bo() {
            O(Ho, Ho.current), O(Fo, Fo.current)
        }

        function Vo(e) {
            Ee(Fo), Io === e && (Io = null), Ee(Ho)
        }
        var Ho = Te(0);

        function Uo(e, t) {
            O(Fo, Fo.current), O(Ho, t)
        }

        function Wo(e) {
            Ee(Ho), Ee(Fo), Io === e && (Io = null)
        }

        function Go(e) {
            for (var t = e; t !== null;) {
                if (t.tag === 13) {
                    var n = t.memoizedState;
                    if (n !== null && (n = n.dehydrated, n === null || om(n) || sm(n))) return t
                } else if (t.tag === 19 && t.memoizedProps.revealOrder !== `independent`) {
                    if (t.flags & 128) return t
                } else if (t.child !== null) {
                    t.child.return = t, t = t.child;
                    continue
                }
                if (t === e) break;
                for (; t.sibling === null;) {
                    if (t.return === null || t.return === e) return null;
                    t = t.return
                }
                t.sibling.return = t.return, t = t.sibling
            }
            return null
        }
        var Ko = 0,
            L = null,
            R = null,
            qo = null,
            Jo = !1,
            Yo = !1,
            Xo = !1,
            Zo = 0,
            Qo = 0,
            $o = null,
            es = 0;

        function z() {
            throw Error(i(321))
        }

        function ts(e, t) {
            if (t === null) return !1;
            for (var n = 0; n < t.length && n < e.length; n++)
                if (!Kr(e[n], t[n])) return !1;
            return !0
        }

        function ns(e, t, n, r, i, a) {
            return Ko = a, L = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, E.H = e === null || e.memoizedState === null ? vc : yc, Xo = !1, a = n(r, i), Xo = !1, Yo && (a = is(t, n, r, i)), rs(e), a
        }

        function rs(e) {
            E.H = _c;
            var t = R !== null && R.next !== null;
            if (Ko = 0, qo = R = L = null, Jo = !1, Qo = 0, $o = null, t) throw Error(i(300));
            e === null || Ic || (e = e.dependencies, e !== null && Da(e) && (Ic = !0))
        }

        function is(e, t, n, r) {
            L = e;
            var a = 0;
            do {
                if (Yo && ($o = null), Qo = 0, Yo = !1, 25 <= a) throw Error(i(301));
                if (a += 1, qo = R = null, e.updateQueue != null) {
                    var o = e.updateQueue;
                    o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0)
                }
                E.H = bc, o = t(n, r)
            } while (Yo);
            return o
        }

        function as() {
            var e = E.H,
                t = e.useState()[0];
            return t = typeof t.then == `function` ? ds(t) : t, e = e.useState()[0], (R === null ? null : R.memoizedState) !== e && (L.flags |= 1024), t
        }

        function os() {
            var e = Zo !== 0;
            return Zo = 0, e
        }

        function ss(e, t, n) {
            t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n
        }

        function cs(e) {
            if (Jo) {
                for (e = e.memoizedState; e !== null;) {
                    var t = e.queue;
                    t !== null && (t.pending = null), e = e.next
                }
                Jo = !1
            }
            Ko = 0, qo = R = L = null, Yo = !1, Qo = Zo = 0, $o = null
        }

        function ls() {
            var e = {
                memoizedState: null,
                baseState: null,
                baseQueue: null,
                queue: null,
                next: null
            };
            return qo === null ? L.memoizedState = qo = e : qo = qo.next = e, qo
        }

        function B() {
            if (R === null) {
                var e = L.alternate;
                e = e === null ? null : e.memoizedState
            } else e = R.next;
            var t = qo === null ? L.memoizedState : qo.next;
            if (t !== null) qo = t, R = e;
            else {
                if (e === null) throw L.alternate === null ? Error(i(467)) : Error(i(310));
                R = e, e = {
                    memoizedState: R.memoizedState,
                    baseState: R.baseState,
                    baseQueue: R.baseQueue,
                    queue: R.queue,
                    next: null
                }, qo === null ? L.memoizedState = qo = e : qo = qo.next = e
            }
            return qo
        }

        function us() {
            return {
                lastEffect: null,
                events: null,
                stores: null,
                memoCache: null
            }
        }

        function ds(e) {
            var t = Qo;
            return Qo += 1, $o === null && ($o = []), e = io($o, e, t), t = L, (qo === null ? t.memoizedState : qo.next) === null && (t = t.alternate, E.H = t === null || t.memoizedState === null ? vc : yc), e
        }

        function fs(e) {
            if (typeof e == `object` && e) {
                if (typeof e.then == `function`) return ds(e);
                if (e.$$typeof === ge) return;
                if (e.$$typeof === oe) return ka(e)
            }
            throw Error(i(438, String(e)))
        }

        function ps(e) {
            var t = null,
                n = L.updateQueue;
            if (n !== null && (t = n.memoCache), t == null) {
                var r = L.alternate;
                r !== null && (r = r.updateQueue, r !== null && (r = r.memoCache, r != null && (t = {
                    data: r.data.map(function(e) {
                        return e.slice()
                    }),
                    index: 0
                })))
            }
            if (t ??= {
                    data: [],
                    index: 0
                }, n === null && (n = us(), L.updateQueue = n), n.memoCache = t, n = t.data[t.index], n === void 0)
                for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = me;
            return t.index++, n
        }

        function ms(e, t) {
            return typeof t == `function` ? t(e) : t
        }

        function hs(e) {
            return gs(B(), R, e)
        }

        function gs(e, t, n) {
            var r = e.queue;
            if (r === null) throw Error(i(311));
            r.lastRenderedReducer = n;
            var a = e.baseQueue,
                o = r.pending;
            if (o !== null) {
                if (a !== null) {
                    var s = a.next;
                    a.next = o.next, o.next = s
                }
                t.baseQueue = a = o, r.pending = null
            }
            if (o = e.baseState, a === null) e.memoizedState = o;
            else {
                t = a.next;
                var c = s = null,
                    l = null,
                    u = t,
                    d = !1;
                do {
                    var f = u.lane & -536870913;
                    if (f === u.lane ? (Ko & f) === f : (q & f) === f) {
                        var p = u.revertLane;
                        if (p === 0) l !== null && (l = l.next = {
                            lane: 0,
                            revertLane: 0,
                            gesture: null,
                            action: u.action,
                            hasEagerState: u.hasEagerState,
                            eagerState: u.eagerState,
                            next: null
                        }), f === Ua && (d = !0);
                        else if ((Ko & p) === p) {
                            u = u.next, p === Ua && (d = !0);
                            continue
                        } else f = {
                            lane: 0,
                            revertLane: u.revertLane,
                            gesture: null,
                            action: u.action,
                            hasEagerState: u.hasEagerState,
                            eagerState: u.eagerState,
                            next: null
                        }, l === null ? (c = l = f, s = o) : l = l.next = f, L.lanes |= p, sd |= p;
                        f = u.action, Xo && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f)
                    } else p = {
                        lane: f,
                        revertLane: u.revertLane,
                        gesture: u.gesture,
                        action: u.action,
                        hasEagerState: u.hasEagerState,
                        eagerState: u.eagerState,
                        next: null
                    }, l === null ? (c = l = p, s = o) : l = l.next = p, L.lanes |= f, sd |= f;
                    u = u.next
                } while (u !== null && u !== t);
                if (l === null ? s = o : l.next = c, !Kr(o, e.memoizedState) && (Ic = !0, d && (n = Wa, n !== null))) throw n;
                e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o
            }
            return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch]
        }

        function _s(e) {
            var t = B(),
                n = t.queue;
            if (n === null) throw Error(i(311));
            n.lastRenderedReducer = e;
            var r = n.dispatch,
                a = n.pending,
                o = t.memoizedState;
            if (a !== null) {
                n.pending = null;
                var s = a = a.next;
                do o = e(o, s.action), s = s.next; while (s !== a);
                Kr(o, t.memoizedState) || (Ic = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o
            }
            return [o, r]
        }

        function vs(e, t, n) {
            var r = L,
                a = B(),
                o = I;
            if (o) {
                if (n === void 0) throw Error(i(407));
                n = n()
            } else n = t();
            var s = !Kr((R || a).memoizedState, n);
            if (s && (a.memoizedState = n, Ic = !0), a = a.queue, Us(xs.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || qo !== null && !!(qo.memoizedState.tag & 1), Rs(e ? 9 : 8, {
                    destroy: void 0
                }, bs.bind(null, r, a, n, t), null), e) {
                if (r.flags |= 2048, G === null) throw Error(i(349));
                o || Ko & 127 || ys(r, t, n)
            }
            return n
        }

        function ys(e, t, n) {
            e.flags |= 16384, e = {
                getSnapshot: t,
                value: n
            }, t = L.updateQueue, t === null ? (t = us(), L.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e))
        }

        function bs(e, t, n, r) {
            t.value = n, t.getSnapshot = r, Ss(t) && Cs(e)
        }

        function xs(e, t, n) {
            return n(function() {
                Ss(t) && Cs(e)
            })
        }

        function Ss(e) {
            var t = e.getSnapshot;
            e = e.value;
            try {
                var n = t();
                return !Kr(e, n)
            } catch {
                return !0
            }
        }

        function Cs(e) {
            var t = Ni(e, 2);
            t !== null && Pd(t, e, 2)
        }

        function ws(e) {
            var t = ls();
            if (typeof e == `function`) {
                var n = e;
                if (e = n(), Xo) {
                    it(!0);
                    try {
                        n()
                    } finally {
                        it(!1)
                    }
                }
            }
            return t.memoizedState = t.baseState = e, t.queue = {
                pending: null,
                lanes: 0,
                dispatch: null,
                lastRenderedReducer: ms,
                lastRenderedState: e
            }, t
        }

        function Ts(e, t, n, r) {
            return e.baseState = n, gs(e, R, typeof r == `function` ? r : ms)
        }

        function Es(e, t, n, r, a) {
            if (mc(e)) throw Error(i(485));
            if (e = t.action, e !== null) {
                var o = {
                    payload: a,
                    action: e,
                    next: null,
                    isTransition: !0,
                    status: `pending`,
                    value: null,
                    reason: null,
                    listeners: [],
                    then: function(e) {
                        o.listeners.push(e)
                    }
                };
                E.T === null ? o.isTransition = !1 : n(!0), r(o), n = t.pending, n === null ? (o.next = t.pending = o, Ds(t, o)) : (o.next = n.next, t.pending = n.next = o)
            }
        }

        function Ds(e, t) {
            var n = t.action,
                r = t.payload,
                i = e.state;
            if (t.isTransition) {
                var a = E.T,
                    o = {};
                o.types = a === null ? null : a.types, E.T = o;
                try {
                    var s = n(i, r),
                        c = E.S;
                    c !== null && c(o, s), Os(e, t, s)
                } catch (n) {
                    As(e, t, n)
                } finally {
                    a !== null && o.types !== null && (a.types = o.types), E.T = a
                }
            } else try {
                a = n(i, r), Os(e, t, a)
            } catch (n) {
                As(e, t, n)
            }
        }

        function Os(e, t, n) {
            typeof n == `object` && n && typeof n.then == `function` ? n.then(function(n) {
                ks(e, t, n)
            }, function(n) {
                return As(e, t, n)
            }) : ks(e, t, n)
        }

        function ks(e, t, n) {
            t.status = `fulfilled`, t.value = n, js(t), e.state = n, t = e.pending, t !== null && (n = t.next, n === t ? e.pending = null : (n = n.next, t.next = n, Ds(e, n)))
        }

        function As(e, t, n) {
            var r = e.pending;
            if (e.pending = null, r !== null) {
                r = r.next;
                do t.status = `rejected`, t.reason = n, js(t), t = t.next; while (t !== r)
            }
            e.action = null
        }

        function js(e) {
            e = e.listeners;
            for (var t = 0; t < e.length; t++)(0, e[t])()
        }

        function Ms(e, t) {
            return t
        }

        function Ns(e, t) {
            if (I) {
                var n = G.formState;
                if (n !== null) {
                    e: {
                        var r = L;
                        if (I) {
                            if (F) {
                                t: {
                                    for (var i = F, a = ua; i.nodeType !== 8;)
                                        if (!a || (i = lm(i.nextSibling), i === null)) {
                                            i = null;
                                            break t
                                        }
                                    a = i.data,
                                    i = a === `F!` || a === `F` ? i : null
                                }
                                if (i) {
                                    F = lm(i.nextSibling), r = i.data === `F!`;
                                    break e
                                }
                            }
                            fa(r)
                        }
                        r = !1
                    }
                    r && (t = n[0])
                }
            }
            return n = ls(), n.memoizedState = n.baseState = t, r = {
                pending: null,
                lanes: 0,
                dispatch: null,
                lastRenderedReducer: Ms,
                lastRenderedState: t
            }, n.queue = r, n = dc.bind(null, L, r), r.dispatch = n, r = ws(!1), a = pc.bind(null, L, !1, r.queue), r = ls(), i = {
                state: t,
                dispatch: null,
                action: e,
                pending: null
            }, r.queue = i, n = Es.bind(null, L, i, a, n), i.dispatch = n, r.memoizedState = e, [t, n, !1]
        }

        function Ps(e) {
            return Fs(B(), R, e)
        }

        function Fs(e, t, n) {
            if (t = gs(e, t, Ms)[0], e = hs(ms)[0], typeof t == `object` && t && typeof t.then == `function`) try {
                var r = ds(t)
            } catch (e) {
                throw e === $a ? to : e
            } else r = t;
            t = B();
            var i = t.queue,
                a = i.dispatch;
            return n !== t.memoizedState && (L.flags |= 2048, Rs(9, {
                destroy: void 0
            }, Is.bind(null, i, n), null)), [r, a, e]
        }

        function Is(e, t) {
            e.action = t
        }

        function Ls(e) {
            var t = B(),
                n = R;
            if (n !== null) return Fs(t, n, e);
            B(), t = t.memoizedState, n = B();
            var r = n.queue.dispatch;
            return n.memoizedState = e, [t, r, !1]
        }

        function Rs(e, t, n, r) {
            return e = {
                tag: e,
                create: n,
                deps: r,
                inst: t,
                next: null
            }, t = L.updateQueue, t === null && (t = us(), L.updateQueue = t), n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e
        }

        function zs() {
            return B().memoizedState
        }

        function Bs(e, t, n, r) {
            var i = ls();
            L.flags |= e, i.memoizedState = Rs(1 | t, {
                destroy: void 0
            }, n, r === void 0 ? null : r)
        }

        function Vs(e, t, n, r) {
            var i = B();
            r = r === void 0 ? null : r;
            var a = i.memoizedState.inst;
            R !== null && r !== null && ts(r, R.memoizedState.deps) ? i.memoizedState = Rs(t, a, n, r) : (L.flags |= e, i.memoizedState = Rs(1 | t, a, n, r))
        }

        function Hs(e, t) {
            Bs(8390656, 8, e, t)
        }

        function Us(e, t) {
            Vs(2048, 8, e, t)
        }

        function Ws(e) {
            L.flags |= 4;
            var t = L.updateQueue;
            if (t === null) t = us(), L.updateQueue = t, t.events = [e];
            else {
                var n = t.events;
                n === null ? t.events = [e] : n.push(e)
            }
        }

        function Gs(e) {
            var t = B().memoizedState;
            return Ws({
                    ref: t,
                    nextImpl: e
                }),
                function() {
                    if (W & 2) throw Error(i(440));
                    return t.impl.apply(void 0, arguments)
                }
        }

        function Ks(e, t) {
            return Vs(4, 2, e, t)
        }

        function qs(e, t) {
            return Vs(4, 4, e, t)
        }

        function Js(e, t) {
            if (typeof t == `function`) {
                e = e();
                var n = t(e);
                return function() {
                    typeof n == `function` ? n() : t(null)
                }
            }
            if (t != null) return e = e(), t.current = e,
                function() {
                    t.current = null
                }
        }

        function Ys(e, t, n) {
            n = n == null ? null : n.concat([e]), Vs(4, 4, Js.bind(null, t, e), n)
        }

        function Xs() {}

        function Zs(e, t) {
            var n = B();
            t = t === void 0 ? null : t;
            var r = n.memoizedState;
            return t !== null && ts(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e)
        }

        function Qs(e, t) {
            var n = B();
            t = t === void 0 ? null : t;
            var r = n.memoizedState;
            if (t !== null && ts(t, r[1])) return r[0];
            if (r = e(), Xo) {
                it(!0);
                try {
                    e()
                } finally {
                    it(!1)
                }
            }
            return n.memoizedState = [r, t], r
        }

        function $s(e, t, n) {
            return n === void 0 || Ko & 0x40000000 && !(q & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = Md(), L.lanes |= e, sd |= e, n)
        }

        function ec(e, t, n, r) {
            return Kr(n, t) ? n : Ao.current === null ? !(Ko & 106) || Ko & 0x40000000 && !(q & 261930) ? (Ic = !0, e.memoizedState = n) : (e = Md(), L.lanes |= e, sd |= e, t) : (e = $s(e, n, r), Kr(e, t) || (Ic = !0), e)
        }

        function tc(e, t, n, r, i) {
            var a = D.p;
            D.p = a !== 0 && 8 > a ? a : 8;
            var o = E.T,
                s = {};
            s.types = o === null ? null : o.types, E.T = s, pc(e, !1, t, n);
            try {
                var c = i(),
                    l = E.S;
                l !== null && l(s, c), typeof c == `object` && c && typeof c.then == `function` ? fc(e, t, qa(c, r), jd(e)) : fc(e, t, r, jd(e))
            } catch (n) {
                fc(e, t, {
                    then: function() {},
                    status: `rejected`,
                    reason: n
                }, jd())
            } finally {
                D.p = a, o !== null && s.types !== null && (o.types = s.types), E.T = o
            }
        }

        function nc() {}

        function rc(e, t, n, r) {
            if (e.tag !== 5) throw Error(i(476));
            tc(e, ic(e).queue, t, Se, n === null ? nc : function() {
                return ac(e), n(r)
            })
        }

        function ic(e) {
            var t = e.memoizedState;
            if (t !== null) return t;
            t = {
                memoizedState: Se,
                baseState: Se,
                baseQueue: null,
                queue: {
                    pending: null,
                    lanes: 0,
                    dispatch: null,
                    lastRenderedReducer: ms,
                    lastRenderedState: Se
                },
                next: null
            };
            var n = {};
            return t.next = {
                memoizedState: n,
                baseState: n,
                baseQueue: null,
                queue: {
                    pending: null,
                    lanes: 0,
                    dispatch: null,
                    lastRenderedReducer: ms,
                    lastRenderedState: n
                },
                next: null
            }, e.memoizedState = t, e = e.alternate, e !== null && (e.memoizedState = t), t
        }

        function ac(e) {
            var t = ic(e);
            t.next === null && (t = e.alternate.memoizedState), fc(e, t.next.queue, {}, jd())
        }

        function oc() {
            return ka(sh)
        }

        function sc() {
            return B().memoizedState
        }

        function cc() {
            return B().memoizedState
        }

        function lc(e) {
            for (var t = e.return; t !== null;) {
                switch (t.tag) {
                    case 24:
                    case 3:
                        var n = jd();
                        e = xo(n);
                        var r = So(t, e, n);
                        r !== null && (Pd(r, t, n), Co(r, t, n)), t = {
                            cache: Ia()
                        }, e.payload = t;
                        return
                }
                t = t.return
            }
        }

        function uc(e, t, n) {
            var r = jd();
            n = {
                lane: r,
                revertLane: 0,
                gesture: null,
                action: n,
                hasEagerState: !1,
                eagerState: null,
                next: null
            }, mc(e) ? hc(t, n) : (n = Mi(e, t, n, r), n !== null && (Pd(n, e, r), gc(n, t, r)))
        }

        function dc(e, t, n) {
            fc(e, t, n, jd())
        }

        function fc(e, t, n, r) {
            var i = {
                lane: r,
                revertLane: 0,
                gesture: null,
                action: n,
                hasEagerState: !1,
                eagerState: null,
                next: null
            };
            if (mc(e)) hc(t, i);
            else {
                var a = e.alternate;
                if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
                    var o = t.lastRenderedState,
                        s = a(o, n);
                    if (i.hasEagerState = !0, i.eagerState = s, Kr(s, o)) return ji(e, t, i, 0), G === null && Ai(), !1
                } catch {}
                if (n = Mi(e, t, i, r), n !== null) return Pd(n, e, r), gc(n, t, r), !0
            }
            return !1
        }

        function pc(e, t, n, r) {
            if (r = {
                    lane: 2,
                    revertLane: Pf(),
                    gesture: null,
                    action: r,
                    hasEagerState: !1,
                    eagerState: null,
                    next: null
                }, mc(e)) {
                if (t) throw Error(i(479))
            } else t = Mi(e, n, r, 2), t !== null && Pd(t, e, 2)
        }

        function mc(e) {
            var t = e.alternate;
            return e === L || t !== null && t === L
        }

        function hc(e, t) {
            Yo = Jo = !0;
            var n = e.pending;
            n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t
        }

        function gc(e, t, n) {
            if (n & 4194048) {
                var r = t.lanes;
                r &= e.pendingLanes, n |= r, t.lanes = n, St(e, n)
            }
        }
        var _c = {
                readContext: ka,
                use: fs,
                useCallback: z,
                useContext: z,
                useEffect: z,
                useImperativeHandle: z,
                useLayoutEffect: z,
                useInsertionEffect: z,
                useMemo: z,
                useReducer: z,
                useRef: z,
                useState: z,
                useDebugValue: z,
                useDeferredValue: z,
                useTransition: z,
                useSyncExternalStore: z,
                useId: z,
                useHostTransitionStatus: z,
                useFormState: z,
                useActionState: z,
                useOptimistic: z,
                useMemoCache: z,
                useCacheRefresh: z,
                useEffectEvent: z
            },
            vc = {
                readContext: ka,
                use: fs,
                useCallback: function(e, t) {
                    return ls().memoizedState = [e, t === void 0 ? null : t], e
                },
                useContext: ka,
                useEffect: Hs,
                useImperativeHandle: function(e, t, n) {
                    n = n == null ? null : n.concat([e]), Bs(4194308, 4, Js.bind(null, t, e), n)
                },
                useLayoutEffect: function(e, t) {
                    return Bs(4194308, 4, e, t)
                },
                useInsertionEffect: function(e, t) {
                    Bs(4, 2, e, t)
                },
                useMemo: function(e, t) {
                    var n = ls();
                    t = t === void 0 ? null : t;
                    var r = e();
                    if (Xo) {
                        it(!0);
                        try {
                            e()
                        } finally {
                            it(!1)
                        }
                    }
                    return n.memoizedState = [r, t], r
                },
                useReducer: function(e, t, n) {
                    var r = ls();
                    if (n !== void 0) {
                        var i = n(t);
                        if (Xo) {
                            it(!0);
                            try {
                                n(t)
                            } finally {
                                it(!1)
                            }
                        }
                    } else i = t;
                    return r.memoizedState = r.baseState = i, e = {
                        pending: null,
                        lanes: 0,
                        dispatch: null,
                        lastRenderedReducer: e,
                        lastRenderedState: i
                    }, r.queue = e, e = e.dispatch = uc.bind(null, L, e), [r.memoizedState, e]
                },
                useRef: function(e) {
                    var t = ls();
                    return e = {
                        current: e
                    }, t.memoizedState = e
                },
                useState: function(e) {
                    e = ws(e);
                    var t = e.queue,
                        n = dc.bind(null, L, t);
                    return t.dispatch = n, [e.memoizedState, n]
                },
                useDebugValue: Xs,
                useDeferredValue: function(e, t) {
                    return $s(ls(), e, t)
                },
                useTransition: function() {
                    var e = ws(!1);
                    return e = tc.bind(null, L, e.queue, !0, !1), ls().memoizedState = e, [!1, e]
                },
                useSyncExternalStore: function(e, t, n) {
                    var r = L,
                        a = ls();
                    if (I) {
                        if (n === void 0) throw Error(i(407));
                        n = n()
                    } else {
                        if (n = t(), G === null) throw Error(i(349));
                        q & 127 || ys(r, t, n)
                    }
                    a.memoizedState = n;
                    var o = {
                        value: n,
                        getSnapshot: t
                    };
                    return a.queue = o, Hs(xs.bind(null, r, o, e), [e]), r.flags |= 2048, Rs(9, {
                        destroy: void 0
                    }, bs.bind(null, r, o, n, t), null), n
                },
                useId: function() {
                    var e = ls(),
                        t = G.identifierPrefix;
                    if (I) {
                        var n = na,
                            r = ta;
                        n = (r & ~(1 << 32 - at(r) - 1)).toString(32) + n, t = `_` + t + `R_` + n, n = Zo++, 0 < n && (t += `H` + n.toString(32)), t += `_`
                    } else n = es++, t = `_` + t + `r_` + n.toString(32) + `_`;
                    return e.memoizedState = t
                },
                useHostTransitionStatus: oc,
                useFormState: Ns,
                useActionState: Ns,
                useOptimistic: function(e) {
                    var t = ls();
                    t.memoizedState = t.baseState = e;
                    var n = {
                        pending: null,
                        lanes: 0,
                        dispatch: null,
                        lastRenderedReducer: null,
                        lastRenderedState: null
                    };
                    return t.queue = n, t = pc.bind(null, L, !0, n), n.dispatch = t, [e, t]
                },
                useMemoCache: ps,
                useCacheRefresh: function() {
                    return ls().memoizedState = lc.bind(null, L)
                },
                useEffectEvent: function(e) {
                    var t = ls(),
                        n = {
                            impl: e
                        };
                    return t.memoizedState = n,
                        function() {
                            if (W & 2) throw Error(i(440));
                            return n.impl.apply(void 0, arguments)
                        }
                }
            },
            yc = {
                readContext: ka,
                use: fs,
                useCallback: Zs,
                useContext: ka,
                useEffect: Us,
                useImperativeHandle: Ys,
                useInsertionEffect: Ks,
                useLayoutEffect: qs,
                useMemo: Qs,
                useReducer: hs,
                useRef: zs,
                useState: function() {
                    return hs(ms)
                },
                useDebugValue: Xs,
                useDeferredValue: function(e, t) {
                    return ec(B(), R.memoizedState, e, t)
                },
                useTransition: function() {
                    var e = hs(ms)[0],
                        t = B().memoizedState;
                    return [typeof e == `boolean` ? e : ds(e), t]
                },
                useSyncExternalStore: vs,
                useId: sc,
                useHostTransitionStatus: oc,
                useFormState: Ps,
                useActionState: Ps,
                useOptimistic: function(e, t) {
                    return Ts(B(), R, e, t)
                },
                useMemoCache: ps,
                useCacheRefresh: cc,
                useEffectEvent: Gs
            },
            bc = {
                readContext: ka,
                use: fs,
                useCallback: Zs,
                useContext: ka,
                useEffect: Us,
                useImperativeHandle: Ys,
                useInsertionEffect: Ks,
                useLayoutEffect: qs,
                useMemo: Qs,
                useReducer: _s,
                useRef: zs,
                useState: function() {
                    return _s(ms)
                },
                useDebugValue: Xs,
                useDeferredValue: function(e, t) {
                    var n = B();
                    return R === null ? $s(n, e, t) : ec(n, R.memoizedState, e, t)
                },
                useTransition: function() {
                    var e = _s(ms)[0],
                        t = B().memoizedState;
                    return [typeof e == `boolean` ? e : ds(e), t]
                },
                useSyncExternalStore: vs,
                useId: sc,
                useHostTransitionStatus: oc,
                useFormState: Ls,
                useActionState: Ls,
                useOptimistic: function(e, t) {
                    var n = B();
                    return R === null ? (n.baseState = e, [e, n.queue.dispatch]) : Ts(n, R, e, t)
                },
                useMemoCache: ps,
                useCacheRefresh: cc,
                useEffectEvent: Gs
            };

        function xc(e, t, n, r) {
            t = e.memoizedState, n = n(r, t), n = n == null ? t : C({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n)
        }
        var Sc = {
            enqueueSetState: function(e, t, n) {
                e = e._reactInternals;
                var r = jd(),
                    i = xo(r);
                i.payload = t, n != null && (i.callback = n), t = So(e, i, r), t !== null && (Pd(t, e, r), Co(t, e, r))
            },
            enqueueReplaceState: function(e, t, n) {
                e = e._reactInternals;
                var r = jd(),
                    i = xo(r);
                i.tag = 1, i.payload = t, n != null && (i.callback = n), t = So(e, i, r), t !== null && (Pd(t, e, r), Co(t, e, r))
            },
            enqueueForceUpdate: function(e, t) {
                e = e._reactInternals;
                var n = jd(),
                    r = xo(n);
                r.tag = 2, t != null && (r.callback = t), t = So(e, r, n), t !== null && (Pd(t, e, n), Co(t, e, n))
            }
        };

        function Cc(e, t, n, r, i, a, o) {
            return e = e.stateNode, typeof e.shouldComponentUpdate == `function` ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !qr(n, r) || !qr(i, a) : !0
        }

        function wc(e, t, n, r) {
            e = t.state, typeof t.componentWillReceiveProps == `function` && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == `function` && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Sc.enqueueReplaceState(t, t.state, null)
        }

        function Tc(e, t) {
            var n = t;
            if (`ref` in t)
                for (var r in n = {}, t) r !== `ref` && (n[r] = t[r]);
            if (e = e.defaultProps)
                for (var i in n === t && (n = C({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
            return n
        }

        function Ec(e) {
            Ei(e)
        }

        function Dc(e) {
            console.error(e)
        }

        function Oc(e) {
            Ei(e)
        }

        function kc(e, t) {
            try {
                (0, e.onUncaughtError)(t.value, {
                    componentStack: t.stack
                })
            } catch (e) {
                setTimeout(function() {
                    throw e
                })
            }
        }

        function Ac(e, t, n) {
            try {
                (0, e.onCaughtError)(n.value, {
                    componentStack: n.stack,
                    errorBoundary: t.tag === 1 ? t.stateNode : null
                })
            } catch (e) {
                setTimeout(function() {
                    throw e
                })
            }
        }

        function jc(e, t, n) {
            return n = xo(n), n.tag = 3, n.payload = {
                element: null
            }, n.callback = function() {
                kc(e, t)
            }, n
        }

        function Mc(e) {
            return e = xo(e), e.tag = 3, e
        }

        function Nc(e, t, n, r) {
            var i = n.type.getDerivedStateFromError;
            if (typeof i == `function`) {
                var a = r.value;
                e.payload = function() {
                    return i(a)
                }, e.callback = function() {
                    Ac(t, n, r)
                }
            }
            var o = n.stateNode;
            o !== null && typeof o.componentDidCatch == `function` && (e.callback = function() {
                Ac(t, n, r), typeof i != `function` && (yd === null ? yd = new Set([this]) : yd.add(this));
                var e = r.stack;
                this.componentDidCatch(r.value, {
                    componentStack: e === null ? `` : e
                })
            })
        }

        function Pc(e, t, n, r, a) {
            if (n.flags |= 32768, typeof r == `object` && r && typeof r.then == `function`) {
                if (t = n.alternate, t !== null && Ea(t, n, a, !0), n = Fo.current, n !== null) {
                    switch (n.tag) {
                        case 31:
                        case 13:
                        case 19:
                            return Io === null ? Kd() : n.alternate === null && Y === 0 && (Y = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === no ? n.flags |= 16384 : (t = n.updateQueue, t === null ? n.updateQueue = new Set([r]) : t.add(r), mf(e, r, a)), !1;
                        case 22:
                            return n.flags |= 65536, r === no ? n.flags |= 16384 : (t = n.updateQueue, t === null ? (t = {
                                transitions: null,
                                markerInstances: null,
                                retryQueue: new Set([r])
                            }, n.updateQueue = t) : (n = t.retryQueue, n === null ? t.retryQueue = new Set([r]) : n.add(r)), mf(e, r, a)), !1
                    }
                    throw Error(i(435, n.tag))
                }
                return mf(e, r, a), Kd(), !1
            }
            if (I) return t = Fo.current, t === null ? (r !== da && (t = Error(i(423), {
                cause: r
            }), va(P(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = P(r, n), a = jc(e.stateNode, r, a), wo(e, a), Y !== 4 && (Y = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== da && (e = Error(i(422), {
                cause: r
            }), va(P(e, n)))), !1;
            var o = Error(i(520), {
                cause: r
            });
            if (o = P(o, n), fd === null ? fd = [o] : fd.push(o), Y !== 4 && (Y = 2), t === null) return !0;
            r = P(r, n), n = t;
            do {
                switch (n.tag) {
                    case 3:
                        return n.flags |= 65536, e = a & -a, n.lanes |= e, e = jc(n.stateNode, r, e), wo(n, e), !1;
                    case 1:
                        if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == `function` || o !== null && typeof o.componentDidCatch == `function` && (yd === null || !yd.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = Mc(a), Nc(a, e, n, r), wo(n, a), !1;
                        break;
                    case 22:
                        if (n.memoizedState !== null) return n.flags |= 65536, !1
                }
                n = n.return
            } while (n !== null);
            return !1
        }
        var Fc = Error(i(461)),
            Ic = !1;

        function Lc(e, t, n, r) {
            t.child = e === null ? _o(t, null, n, r) : go(t, e.child, n, r)
        }

        function Rc(e, t, n, r, i) {
            n = n.render;
            var a = t.ref;
            if (`ref` in r) {
                var o = {};
                for (var s in r) s !== `ref` && (o[s] = r[s])
            } else o = r;
            return Oa(t), r = ns(e, t, n, o, a, i), s = os(), e !== null && !Ic ? (ss(e, t, i), fl(e, t, i)) : (I && s && aa(t), t.flags |= 1, Lc(e, t, r, i), t.child)
        }

        function zc(e, t, n, r, i) {
            if (e === null) {
                var a = n.type;
                return typeof a == `function` && !zi(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Bc(e, t, a, r, i)) : (e = Hi(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e)
            }
            if (a = e.child, !pl(e, i)) {
                var o = a.memoizedProps;
                if (n = n.compare, n = n === null ? qr : n, n(o, r) && e.ref === t.ref) return fl(e, t, i)
            }
            return t.flags |= 1, e = Bi(a, r), e.ref = t.ref, e.return = t, t.child = e
        }

        function Bc(e, t, n, r, i) {
            if (e !== null) {
                var a = e.memoizedProps;
                if (qr(a, r) && e.ref === t.ref) {
                    if (Ic = !1, t.pendingProps = r = a, pl(e, i)) e.flags & 131072 && (Ic = !0);
                    else return t.lanes = e.lanes, fl(e, t, i)
                }
            }
            return Jc(e, t, n, r, i)
        }

        function Vc(e, t, n, r) {
            var i = r.children,
                a = e === null ? null : e.memoizedState;
            if (e === null && t.stateNode === null && (t.stateNode = {
                    _visibility: 1,
                    _pendingMarkers: null,
                    _retryCache: null,
                    _transitions: null
                }), r.mode === `hidden`) {
                if (t.flags & 128) {
                    if (a = a === null ? n : a.baseLanes | n, e !== null) {
                        for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
                        r = i & ~a
                    } else r = 0, t.child = null;
                    return Uc(e, t, a, n, r)
                }
                if (n & 536870912) t.memoizedState = {
                    baseLanes: 0,
                    cachePool: null
                }, e !== null && Za(t, a === null ? null : a.cachePool), a === null ? No() : Mo(t, a), zo(t);
                else return r = t.lanes = 536870912, Uc(e, t, a === null ? n : a.baseLanes | n, n, r)
            } else a === null ? (e !== null && Za(t, null), No(), Bo()) : (Za(t, a.cachePool), Mo(t, a), Bo(), t.memoizedState = null);
            return Lc(e, t, i, n), t.child
        }

        function Hc(e, t) {
            return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
                _visibility: 1,
                _pendingMarkers: null,
                _retryCache: null,
                _transitions: null
            }), t.sibling
        }

        function Uc(e, t, n, r, i) {
            var a = Xa();
            return a = a === null ? null : {
                parent: Fa._currentValue,
                pool: a
            }, t.memoizedState = {
                baseLanes: n,
                cachePool: a
            }, e !== null && Za(t, null), No(), zo(t), e !== null && Ea(e, t, r, !0), t.childLanes = i, null
        }

        function Wc(e, t) {
            return t = rl({
                mode: t.mode,
                children: t.children
            }, e.mode), t.ref = e.ref, e.child = t, t.return = e, t
        }

        function Gc(e, t, n) {
            return go(t, e.child, null, n), e = Wc(t, t.pendingProps), e.flags |= 2, Vo(t), t.memoizedState = null, e
        }

        function Kc(e, t, n) {
            var r = t.pendingProps,
                a = !!(t.flags & 128);
            if (t.flags &= -129, e === null) {
                if (I) {
                    if (r.mode === `hidden`) return e = Wc(t, r), t.lanes = 536870912, e.memoizedState = {
                        baseLanes: 0,
                        cachePool: null
                    }, Hc(null, e);
                    if (Ro(t), (e = F) ? (e = am(e, ua), e = e !== null && e.data === `&` ? e : null, e !== null && (t.memoizedState = {
                            dehydrated: e,
                            treeContext: ea === null ? null : {
                                id: ta,
                                overflow: na
                            },
                            retryLane: 536870912,
                            hydrationErrors: null
                        }, n = Gi(e), n.return = t, t.child = n, ca = t, F = null)) : e = null, e === null) throw fa(t);
                    return t.lanes = 536870912, null
                }
                return Wc(t, r)
            }
            var o = e.memoizedState;
            if (o !== null) {
                var s = o.dehydrated;
                if (Ro(t), a) {
                    if (t.flags & 256) t.flags &= -257, t = Gc(e, t, n);
                    else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
                    else throw Error(i(558))
                } else if (Ic || Ea(e, t, n, !1), a = (n & e.childLanes) !== 0, Ic || a) {
                    if (Ao.current === null) {
                        if (r = G, r !== null && (s = Ct(r, n), s !== 0 && s !== o.retryLane)) throw o.retryLane = s, Ni(e, s), Pd(r, e, s), Fc;
                        Kd()
                    }
                    t = Gc(e, t, n)
                } else e = o.treeContext, F = lm(s.nextSibling), ca = t, I = !0, la = null, ua = !1, e !== null && sa(t, e), t = Wc(t, r), t.flags |= 0x8001000;
                return t
            }
            return e = Bi(e.child, {
                mode: r.mode,
                children: r.children
            }), e.ref = t.ref, t.child = e, e.return = t, e
        }

        function qc(e, t) {
            var n = t.ref;
            if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
            else {
                if (typeof n != `function` && typeof n != `object`) throw Error(i(284));
                (e === null || e.ref !== n) && (t.flags |= 4194816)
            }
        }

        function Jc(e, t, n, r, i) {
            return Oa(t), n = ns(e, t, n, r, void 0, i), r = os(), e !== null && !Ic ? (ss(e, t, i), fl(e, t, i)) : (I && r && aa(t), t.flags |= 1, Lc(e, t, n, i), t.child)
        }

        function Yc(e, t, n, r, i, a) {
            return Oa(t), t.updateQueue = null, n = is(t, r, n, i), rs(e), r = os(), e !== null && !Ic ? (ss(e, t, a), fl(e, t, a)) : (I && r && aa(t), t.flags |= 1, Lc(e, t, n, a), t.child)
        }

        function Xc(e, t, n, r, i) {
            if (Oa(t), t.stateNode === null) {
                var a = Ii,
                    o = n.contextType;
                typeof o == `object` && o && (a = ka(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = Sc, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, yo(t), o = n.contextType, a.context = typeof o == `object` && o ? ka(o) : Ii, a.state = t.memoizedState, o = n.getDerivedStateFromProps, typeof o == `function` && (xc(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == `function` || typeof a.getSnapshotBeforeUpdate == `function` || typeof a.UNSAFE_componentWillMount != `function` && typeof a.componentWillMount != `function` || (o = a.state, typeof a.componentWillMount == `function` && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == `function` && a.UNSAFE_componentWillMount(), o !== a.state && Sc.enqueueReplaceState(a, a.state, null), Do(t, r, a, i), Eo(), a.state = t.memoizedState), typeof a.componentDidMount == `function` && (t.flags |= 4194308), r = !0
            } else if (e === null) {
                a = t.stateNode;
                var s = t.memoizedProps,
                    c = Tc(n, s);
                a.props = c;
                var l = a.context,
                    u = n.contextType;
                o = Ii, typeof u == `object` && u && (o = ka(u));
                var d = n.getDerivedStateFromProps;
                u = typeof d == `function` || typeof a.getSnapshotBeforeUpdate == `function`, s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != `function` && typeof a.componentWillReceiveProps != `function` || (s || l !== o) && wc(t, a, r, o), vo = !1;
                var f = t.memoizedState;
                a.state = f, Do(t, r, a, i), Eo(), l = t.memoizedState, s || f !== l || vo ? (typeof d == `function` && (xc(t, n, d, r), l = t.memoizedState), (c = vo || Cc(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != `function` && typeof a.componentWillMount != `function` || (typeof a.componentWillMount == `function` && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == `function` && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == `function` && (t.flags |= 4194308)) : (typeof a.componentDidMount == `function` && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == `function` && (t.flags |= 4194308), r = !1)
            } else {
                a = t.stateNode, bo(e, t), o = t.memoizedProps, u = Tc(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = Ii, typeof l == `object` && l && (c = ka(l)), s = n.getDerivedStateFromProps, (l = typeof s == `function` || typeof a.getSnapshotBeforeUpdate == `function`) || typeof a.UNSAFE_componentWillReceiveProps != `function` && typeof a.componentWillReceiveProps != `function` || (o !== d || f !== c) && wc(t, a, r, c), vo = !1, f = t.memoizedState, a.state = f, Do(t, r, a, i), Eo();
                var p = t.memoizedState;
                o !== d || f !== p || vo || e !== null && e.dependencies !== null && Da(e.dependencies) ? (typeof s == `function` && (xc(t, n, s, r), p = t.memoizedState), (u = vo || Cc(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && Da(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != `function` && typeof a.componentWillUpdate != `function` || (typeof a.componentWillUpdate == `function` && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == `function` && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == `function` && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == `function` && (t.flags |= 1024)) : (typeof a.componentDidUpdate != `function` || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != `function` || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != `function` || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != `function` || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1)
            }
            return a = r, qc(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != `function` ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = go(t, e.child, null, i), t.child = go(t, null, n, i)) : Lc(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = fl(e, t, i), e
        }

        function Zc(e, t, n, r) {
            return ga(), t.flags |= 256, Lc(e, t, n, r), t.child
        }
        var Qc = {
            dehydrated: null,
            treeContext: null,
            retryLane: 0,
            hydrationErrors: null
        };

        function $c(e) {
            return {
                baseLanes: e,
                cachePool: Qa()
            }
        }

        function el(e, t, n) {
            return e = e === null ? 0 : e.childLanes & ~n, t && (e |= ud), e
        }

        function tl(e, t, n) {
            var r = t.pendingProps,
                i = !1,
                a = !!(t.flags & 128),
                o;
            if ((o = a) || (o = e !== null && e.memoizedState === null ? !1 : !!(Ho.current & 2)), o && (i = !0, t.flags &= -129), o = !!(t.flags & 32), t.flags &= -33, e === null) {
                if (I) {
                    if (i ? Lo(t) : Bo(), (e = F) ? (e = am(e, ua), e = e !== null && e.data !== `&` ? e : null, e !== null && (t.memoizedState = {
                            dehydrated: e,
                            treeContext: ea === null ? null : {
                                id: ta,
                                overflow: na
                            },
                            retryLane: 536870912,
                            hydrationErrors: null
                        }, n = Gi(e), n.return = t, t.child = n, ca = t, F = null)) : e = null, e === null) throw fa(t);
                    return t.lanes = sm(e) ? 32 : 536870912, null
                }
                return a = r.children, r = r.fallback, i ? (Bo(), i = t.mode, a = rl({
                    mode: `hidden`,
                    children: a
                }, i), r = Ui(r, i, n, null), a.return = t, r.return = t, a.sibling = r, t.child = a, r = t.child, r.memoizedState = $c(n), r.childLanes = el(e, o, n), t.memoizedState = Qc, Hc(null, r)) : (Lo(t), nl(t, a))
            }
            var s = e.memoizedState;
            if (s !== null) {
                var c = s.dehydrated;
                if (c !== null) return al(e, t, a, o, r, c, s, n)
            }
            return i ? (Bo(), i = r.fallback, a = t.mode, s = e.child, c = s.sibling, r = Bi(s, {
                mode: `hidden`,
                children: r.children
            }), r.subtreeFlags = s.subtreeFlags & 0x47f00000, c === null ? (i = Ui(i, a, n, null), i.flags |= 2) : i = Bi(c, i), i.return = t, r.return = t, r.sibling = i, t.child = r, Hc(null, r), r = t.child, i = e.child.memoizedState, i === null ? i = $c(n) : (a = i.cachePool, a === null ? a = Qa() : (s = Fa._currentValue, a = a.parent === s ? a : {
                parent: s,
                pool: s
            }), i = {
                baseLanes: i.baseLanes | n,
                cachePool: a
            }), r.memoizedState = i, r.childLanes = el(e, o, n), t.memoizedState = Qc, Hc(e.child, r)) : (Lo(t), n = e.child, e = n.sibling, n = Bi(n, {
                mode: `visible`,
                children: r.children
            }), n.return = t, n.sibling = null, e !== null && (o = t.deletions, o === null ? (t.deletions = [e], t.flags |= 16) : o.push(e)), t.child = n, t.memoizedState = null, n)
        }

        function nl(e, t) {
            return t = rl({
                mode: `visible`,
                children: t
            }, e.mode), t.return = e, e.child = t
        }

        function rl(e, t) {
            return e = Ri(22, e, null, t), e.lanes = 0, e
        }

        function il(e, t, n) {
            return go(t, e.child, null, n), e = nl(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e
        }

        function al(e, t, n, r, a, o, s, c) {
            if (n) return t.flags & 256 ? (Lo(t), t.flags &= -257, il(e, t, c)) : t.memoizedState === null ? (Bo(), o = a.fallback, s = t.mode, a = rl({
                mode: `visible`,
                children: a.children
            }, s), o = Ui(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, go(t, e.child, null, c), a = t.child, a.memoizedState = $c(c), a.childLanes = el(e, r, c), t.memoizedState = Qc, Hc(null, a)) : (Bo(), t.child = e.child, t.flags |= 128, null);
            if (Lo(t), sm(o)) {
                if (r = o.nextSibling && o.nextSibling.dataset, r) var l = r.dgst;
                return r = l, r !== `` && (a = Error(i(419)), a.stack = ``, a.digest = r, va({
                    value: a,
                    source: null,
                    stack: null
                })), il(e, t, c)
            }
            if (Ic || Ea(e, t, c, !1), r = (c & e.childLanes) !== 0, Ic || r) {
                if (Ao.current !== null) return il(e, t, c);
                if (r = G, r !== null && (a = Ct(r, c), a !== 0 && a !== s.retryLane)) throw s.retryLane = a, Ni(e, a), Pd(r, e, a), Fc;
                return om(o) || Kd(), il(e, t, c)
            }
            return om(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, F = lm(o.nextSibling), ca = t, I = !0, la = null, ua = !1, e !== null && sa(t, e), t = nl(t, a.children), t.flags |= 0x8001000, t)
        }

        function ol(e, t, n) {
            e.lanes |= t;
            var r = e.alternate;
            r !== null && (r.lanes |= t), wa(e.return, t, n)
        }

        function sl(e) {
            for (var t = null; e !== null;) {
                var n = e.alternate;
                n !== null && Go(n) === null && (t = e), e = e.sibling
            }
            return t
        }

        function cl(e, t, n, r, i, a) {
            var o = e.memoizedState;
            o === null ? e.memoizedState = {
                isBackwards: t,
                rendering: null,
                renderingStartTime: 0,
                last: r,
                tail: n,
                tailMode: i,
                treeForkCount: a
            } : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a)
        }

        function ll(e) {
            var t = e.child;
            for (e.child = null; t !== null;) {
                var n = t.sibling;
                t.sibling = e.child, e.child = t, t = n
            }
        }

        function ul(e, t, n) {
            var r = t.pendingProps,
                i = r.revealOrder,
                a = r.tail;
            r = r.children;
            var o = Ho.current;
            if (t.flags & 128) return Uo(t, o), null;
            var s = !!(o & 2);
            if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Uo(t, o), i === `backwards` && e !== null ? (ll(e), Lc(e, t, r, n), ll(e)) : Lc(e, t, r, n), r = I ? Zi : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
                if (e.tag === 13) e.memoizedState !== null && ol(e, n, t);
                else if (e.tag === 19) ol(e, n, t);
                else if (e.child !== null) {
                    e.child.return = e, e = e.child;
                    continue
                }
                if (e === t) break;
                for (; e.sibling === null;) {
                    if (e.return === null || e.return === t) break e;
                    e = e.return
                }
                e.sibling.return = e.return, e = e.sibling
            }
            switch (i) {
                case `backwards`:
                    n = sl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, ll(t)), cl(t, !0, i, null, a, r);
                    break;
                case `unstable_legacy-backwards`:
                    for (n = null, i = t.child, t.child = null; i !== null;) {
                        if (e = i.alternate, e !== null && Go(e) === null) {
                            t.child = i;
                            break
                        }
                        e = i.sibling, i.sibling = n, n = i, i = e
                    }
                    cl(t, !0, n, null, a, r);
                    break;
                case `together`:
                    cl(t, !1, null, null, void 0, r);
                    break;
                case `independent`:
                    t.memoizedState = null;
                    break;
                default:
                    n = sl(t.child), n === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), cl(t, !1, i, n, a, r)
            }
            return t.child
        }

        function dl(e, t, n) {
            var r = t.pendingProps;
            return Sa(t, t.type, r.value), Lc(e, t, r.children, n), t.child
        }

        function fl(e, t, n) {
            if (e !== null && (t.dependencies = e.dependencies), sd |= t.lanes, (n & t.childLanes) === 0) {
                if (e !== null) {
                    if (Ea(e, t, n, !1), (n & t.childLanes) === 0) return null
                } else return null
            }
            if (e !== null && t.child !== e.child) throw Error(i(153));
            if (t.child !== null) {
                for (e = t.child, n = Bi(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = Bi(e, e.pendingProps), n.return = t;
                n.sibling = null
            }
            return t.child
        }

        function pl(e, t) {
            return (e.lanes & t) !== 0 || (e = e.dependencies, !!(e !== null && Da(e)))
        }

        function ml(e, t, n) {
            switch (t.tag) {
                case 3:
                    je(t, t.stateNode.containerInfo), Sa(t, Fa, e.memoizedState.cache), ga();
                    break;
                case 27:
                case 5:
                    Ne(t);
                    break;
                case 4:
                    je(t, t.stateNode.containerInfo);
                    break;
                case 10:
                    Sa(t, t.type, t.memoizedProps.value);
                    break;
                case 31:
                    if (t.memoizedState !== null) return t.flags |= 128, Ro(t), null;
                    break;
                case 13:
                    var r = t.memoizedState;
                    if (r !== null) {
                        if (r.dehydrated !== null) return Lo(t), t.flags |= 128, null;
                        r = Ea(e, t, n, !1);
                        var i = t.child.childLanes;
                        return r || (n & i) !== 0 ? tl(e, t, n) : (Lo(t), e = fl(e, t, n), e === null ? null : e.sibling)
                    }
                    Lo(t);
                    break;
                case 19:
                    if (t.flags & 128) return ul(e, t, n);
                    if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (Ea(e, t, n, !1), (n & t.childLanes) !== 0), i) {
                        if (r) return ul(e, t, n);
                        t.flags |= 128
                    }
                    if (i = t.memoizedState, i !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Uo(t, Ho.current), r) break;
                    return null;
                case 22:
                    return t.lanes = 0, Vc(e, t, n, t.pendingProps);
                case 24:
                    Sa(t, Fa, e.memoizedState.cache)
            }
            return fl(e, t, n)
        }

        function hl(e, t, n) {
            if (e !== null) {
                if (e.memoizedProps !== t.pendingProps) Ic = !0;
                else {
                    if (!pl(e, n) && !(t.flags & 128)) return Ic = !1, ml(e, t, n);
                    Ic = !!(e.flags & 131072)
                }
            } else Ic = !1, I && t.flags & 1048576 && ia(t, Zi, t.index);
            switch (t.lanes = 0, t.tag) {
                case 16:
                    e: {
                        var r = t.pendingProps;
                        if (e = ao(t.elementType), t.type = e, typeof e == `function`) zi(e) ? (r = Tc(e, r), t.tag = 1, t = Xc(null, t, e, r, n)) : (t.tag = 0, t = Jc(null, t, e, r, n));
                        else {
                            if (e != null) {
                                var a = e.$$typeof;
                                if (a === se) {
                                    t.tag = 11, t = Rc(null, t, e, r, n);
                                    break e
                                }
                                if (a === ue) {
                                    t.tag = 14, t = zc(null, t, e, r, n);
                                    break e
                                }
                                if (a === oe) {
                                    t.tag = 10, t.type = e, t = dl(null, t, n);
                                    break e
                                }
                            }
                            throw t = be(e) || e, Error(i(306, t, ``))
                        }
                    }
                    return t;
                case 0:
                    return Jc(e, t, t.type, t.pendingProps, n);
                case 1:
                    return r = t.type, a = Tc(r, t.pendingProps), Xc(e, t, r, a, n);
                case 3:
                    e: {
                        if (je(t, t.stateNode.containerInfo), e === null) throw Error(i(387));r = t.pendingProps;
                        var o = t.memoizedState;a = o.element,
                        bo(e, t),
                        Do(t, r, null, n);
                        var s = t.memoizedState;
                        if (r = s.cache, Sa(t, Fa, r), r !== o.cache && Ta(t, [Fa], n, !0), Eo(), r = s.element, o.isDehydrated) {
                            if (o = {
                                    element: r,
                                    isDehydrated: !1,
                                    cache: s.cache
                                }, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
                                t = Zc(e, t, r, n);
                                break e
                            }
                            if (r !== a) {
                                a = P(Error(i(424)), t), va(a), t = Zc(e, t, r, n);
                                break e
                            }
                            for (e = t.stateNode.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === `HTML` ? e.ownerDocument.body : e, F = lm(e.firstChild), ca = t, I = !0, la = null, ua = !0, n = _o(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling
                        } else {
                            if (ga(), r === a) {
                                t = fl(e, t, n);
                                break e
                            }
                            Lc(e, t, r, n)
                        }
                        t = t.child
                    }
                    return t;
                case 26:
                    return qc(e, t), e === null ? (n = Nm(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : I || (t.stateNode = fp(t.type, t.pendingProps, ke.current, t)) : t.memoizedState = Nm(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
                case 27:
                    return Ne(t), e === null && I && (r = t.stateNode = hm(t.type, t.pendingProps, ke.current), ca = t, ua = !0, a = F, Sp(t.type) ? (um = a, F = lm(r.firstChild)) : F = a), Lc(e, t, t.pendingProps.children, n), qc(e, t), e === null && (t.flags |= 4194304), t.child;
                case 5:
                    return e === null && I && ((a = r = F) && (r = rm(r, t.type, t.pendingProps, ua), r === null ? a = !1 : (t.stateNode = r, ca = t, F = lm(r.firstChild), ua = !1, a = !0)), a || fa(t)), Ne(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, pp(a, o) ? r = null : s !== null && pp(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = ns(e, t, as, null, null, n), sh._currentValue = a), qc(e, t), Lc(e, t, r, n), t.child;
                case 6:
                    return e === null && I && ((e = n = F) && (n = im(n, t.pendingProps, ua), n === null ? e = !1 : (t.stateNode = n, ca = t, F = null, e = !0)), e || fa(t)), null;
                case 13:
                    return tl(e, t, n);
                case 4:
                    return je(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = go(t, null, r, n) : Lc(e, t, r, n), t.child;
                case 11:
                    return Rc(e, t, t.type, t.pendingProps, n);
                case 7:
                    return r = t.pendingProps, qc(e, t), Lc(e, t, r, n), t.child;
                case 8:
                case 12:
                    return Lc(e, t, t.pendingProps.children, n), t.child;
                case 10:
                    return dl(e, t, n);
                case 9:
                    return a = t.type._context, r = t.pendingProps.children, Oa(t), a = ka(a), r = r(a), t.flags |= 1, Lc(e, t, r, n), t.child;
                case 14:
                    return zc(e, t, t.type, t.pendingProps, n);
                case 15:
                    return Bc(e, t, t.type, t.pendingProps, n);
                case 19:
                    return ul(e, t, n);
                case 31:
                    return Kc(e, t, n);
                case 22:
                    return Vc(e, t, n, t.pendingProps);
                case 24:
                    return Oa(t), r = ka(Fa), e === null ? (a = Xa(), a === null && (a = G, o = Ia(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
                        parent: r,
                        cache: a
                    }, yo(t), Sa(t, Fa, a)) : ((e.lanes & n) !== 0 && (bo(e, t), Do(t, null, null, n), Eo()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, Sa(t, Fa, r), r !== a.cache && Ta(t, [Fa], n, !0)) : (a = {
                        parent: r,
                        cache: r
                    }, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), Sa(t, Fa, r))), Lc(e, t, t.pendingProps.children, n), t.child;
                case 30:
                    return t.stateNode === null && (t.stateNode = {
                        autoName: null,
                        paired: null,
                        clones: null,
                        ref: null
                    }), r = t.pendingProps, r.name != null && r.name !== `auto` ? t.flags |= e === null ? 18882560 : 18874368 : I && aa(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : qc(e, t), Lc(e, t, r.children, n), t.child;
                case 29:
                    throw t.pendingProps
            }
            throw Error(i(156, t.tag))
        }

        function gl(e) {
            e.flags |= 4
        }

        function _l(e, t, n, r, i) {
            var a;
            if ((a = !!(e.mode & 32)) && (a = n === null ? Jm(t, r) : Jm(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
                if (e.flags |= 16777216, (i & 335544128) === i) {
                    if (e.stateNode.complete) e.flags |= 8192;
                    else if (Ud()) e.flags |= 8192;
                    else throw oo = no, eo
                }
            } else e.flags &= -16777217
        }

        function vl(e, t) {
            if (t.type !== `stylesheet` || t.state.loading & 4) e.flags &= -16777217;
            else if (e.flags |= 16777216, !Ym(t)) {
                if (Ud()) e.flags |= 8192;
                else throw oo = no, eo
            }
        }

        function yl(e, t) {
            t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : _t(), e.lanes |= t, dd |= t)
        }

        function bl(e, t) {
            if (!I) switch (e.tailMode) {
                case `visible`:
                    break;
                case `collapsed`:
                    for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
                    r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
                    break;
                default:
                    for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
                    n === null ? e.tail = null : n.sibling = null
            }
        }

        function V(e) {
            var t = e.alternate !== null && e.alternate.child === e.child,
                n = 0,
                r = 0;
            if (t)
                for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
            else
                for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
            return e.subtreeFlags |= r, e.childLanes = n, t
        }

        function xl(e, t, n) {
            var r = t.pendingProps;
            switch (oa(t), t.tag) {
                case 16:
                case 15:
                case 0:
                case 11:
                case 7:
                case 8:
                case 12:
                case 9:
                case 14:
                case 1:
                    return V(t), null;
                case 3:
                    return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), Ca(Fa), Me(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (ha(t) ? gl(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, _a())), V(t), null;
                case 26:
                    var a = t.type,
                        o = t.memoizedState;
                    return e === null ? (gl(t), o === null ? (V(t), _l(t, a, null, r, n)) : (V(t), vl(t, o))) : o ? o === e.memoizedState ? (V(t), t.flags &= -16777217) : (gl(t), V(t), vl(t, o)) : (e = e.memoizedProps, e !== r && gl(t), V(t), _l(t, a, e, r, n)), null;
                case 27:
                    if (Pe(t), n = ke.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && gl(t);
                    else {
                        if (!r) {
                            if (t.stateNode === null) throw Error(i(166));
                            return V(t), t.subtreeFlags &= -33554433, null
                        }
                        e = De.current, ha(t) ? pa(t, e) : (e = hm(a, r, n), t.stateNode = e, gl(t))
                    }
                    return V(t), t.subtreeFlags &= -33554433, null;
                case 5:
                    if (Pe(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && gl(t);
                    else {
                        if (!r) {
                            if (t.stateNode === null) throw Error(i(166));
                            return V(t), t.subtreeFlags &= -33554433, null
                        }
                        if (o = De.current, ha(t)) pa(t, o);
                        else {
                            var s = lp(ke.current);
                            switch (o) {
                                case 1:
                                    o = s.createElementNS(`http://www.w3.org/2000/svg`, a);
                                    break;
                                case 2:
                                    o = s.createElementNS(`http://www.w3.org/1998/Math/MathML`, a);
                                    break;
                                default:
                                    switch (a) {
                                        case `svg`:
                                            o = s.createElementNS(`http://www.w3.org/2000/svg`, a);
                                            break;
                                        case `math`:
                                            o = s.createElementNS(`http://www.w3.org/1998/Math/MathML`, a);
                                            break;
                                        case `script`:
                                            o = s.createElement(`div`), o.innerHTML = `<script><\/script>`, o = o.removeChild(o.firstChild);
                                            break;
                                        case `select`:
                                            o = typeof r.is == `string` ? s.createElement(`select`, {
                                                is: r.is
                                            }) : s.createElement(`select`), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
                                            break;
                                        default:
                                            o = typeof r.is == `string` ? s.createElement(a, {
                                                is: r.is
                                            }) : s.createElement(a)
                                    }
                            }
                            o[At] = t, o[jt] = r;
                            e: for (s = t.child; s !== null;) {
                                if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
                                else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
                                    s.child.return = s, s = s.child;
                                    continue
                                }
                                if (s === t) break;
                                for (; s.sibling === null;) {
                                    if (s.return === null || s.return === t) break e;
                                    s = s.return
                                }
                                s.sibling.return = s.return, s = s.sibling
                            }
                            switch (t.stateNode = o, np(o, a, r), a) {
                                case `button`:
                                case `input`:
                                case `select`:
                                case `textarea`:
                                    r = !!r.autoFocus;
                                    break;
                                case `img`:
                                    r = !0;
                                    break;
                                default:
                                    r = !1
                            }
                            r && gl(t)
                        }
                    }
                    return V(t), t.subtreeFlags &= -33554433, _l(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
                case 6:
                    if (e && t.stateNode != null) e.memoizedProps !== r && gl(t);
                    else {
                        if (typeof r != `string` && t.stateNode === null) throw Error(i(166));
                        if (e = ke.current, ha(t)) {
                            if (e = t.stateNode, n = t.memoizedProps, r = null, a = ca, a !== null) switch (a.tag) {
                                case 27:
                                case 5:
                                    r = a.memoizedProps
                            }
                            e[At] = t, e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || ep(e.nodeValue, n)), e || fa(t, !0)
                        } else e = lp(e).createTextNode(r), e[At] = t, t.stateNode = e
                    }
                    return V(t), null;
                case 31:
                    if (n = t.memoizedState, e === null || e.memoizedState !== null) {
                        if (r = ha(t), n !== null) {
                            if (e === null) {
                                if (!r) throw Error(i(318));
                                if (e = t.memoizedState, e = e === null ? null : e.dehydrated, !e) throw Error(i(557));
                                e[At] = t
                            } else ga(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
                            V(t), e = !1
                        } else n = _a(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
                        if (!e) return t.flags & 256 ? (Vo(t), t) : (Vo(t), null);
                        if (t.flags & 128) throw Error(i(558))
                    }
                    return V(t), null;
                case 13:
                    if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
                        if (a = ha(t), r !== null && r.dehydrated !== null) {
                            if (e === null) {
                                if (!a) throw Error(i(318));
                                if (a = t.memoizedState, a = a === null ? null : a.dehydrated, !a) throw Error(i(317));
                                a[At] = t
                            } else ga(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
                            V(t), a = !1
                        } else a = _a(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
                        if (!a) return t.flags & 256 ? (Vo(t), t) : (Vo(t), null)
                    }
                    return Vo(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), yl(t, t.updateQueue), V(t), null);
                case 4:
                    return Me(), e === null && Wf(t.stateNode.containerInfo), t.flags |= 67108864, V(t), null;
                case 10:
                    return Ca(t.type), V(t), null;
                case 19:
                    if (Wo(t), r = t.memoizedState, r === null) return V(t), null;
                    if (a = !!(t.flags & 128), o = r.rendering, o === null) {
                        if (a) bl(r, !1);
                        else {
                            if (Y !== 0 || e !== null && e.flags & 128)
                                for (e = t.child; e !== null;) {
                                    if (o = Go(e), o !== null) {
                                        for (t.flags |= 128, bl(r, !1), e = o.updateQueue, t.updateQueue = e, yl(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) Vi(n, e), n = n.sibling;
                                        return Uo(t, Ho.current & 1 | 2), I && ra(t, r.treeForkCount), t.child
                                    }
                                    e = e.sibling
                                }
                            r.tail !== null && qe() > _d && (t.flags |= 128, a = !0, bl(r, !1), t.lanes = 4194304)
                        }
                    } else {
                        if (!a) {
                            if (e = Go(o), e !== null) {
                                if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, yl(t, e), bl(r, !0), r.tail === null && r.tailMode !== `collapsed` && r.tailMode !== `visible` && !o.alternate && !I) return V(t), null
                            } else 2 * qe() - r.renderingStartTime > _d && n !== 536870912 && (t.flags |= 128, a = !0, bl(r, !1), t.lanes = 4194304)
                        }
                        r.isBackwards ? (o.sibling = t.child, t.child = o) : (e = r.last, e === null ? t.child = o : e.sibling = o, r.last = o)
                    }
                    if (r.tail !== null) {
                        e = r.tail;
                        e: {
                            for (n = e; n !== null;) {
                                if (n.alternate !== null) {
                                    n = !1;
                                    break e
                                }
                                n = n.sibling
                            }
                            n = !0
                        }
                        return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = qe(), e.sibling = null, o = Ho.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === `visible` || r.tailMode === `collapsed` || !n || I ? Uo(t, o) : (n = o, O(Fo, t), O(Ho, n), Io === null && (Io = t)), I && ra(t, r.treeForkCount), e
                    }
                    return V(t), null;
                case 22:
                case 23:
                    return Vo(t), Po(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (V(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : V(t), n = t.updateQueue, n !== null && yl(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && Ee(Ya), null;
                case 24:
                    return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), Ca(Fa), V(t), null;
                case 25:
                    return null;
                case 30:
                    return t.flags |= 33554432, V(t), null
            }
            throw Error(i(156, t.tag))
        }

        function Sl(e, t) {
            switch (oa(t), t.tag) {
                case 1:
                    return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
                case 3:
                    return Ca(Fa), Me(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
                case 26:
                case 27:
                case 5:
                    return Pe(t), null;
                case 31:
                    if (t.memoizedState !== null) {
                        if (Vo(t), t.alternate === null) throw Error(i(340));
                        ga()
                    }
                    return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
                case 13:
                    if (Vo(t), e = t.memoizedState, e !== null && e.dehydrated !== null) {
                        if (t.alternate === null) throw Error(i(340));
                        ga()
                    }
                    return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
                case 19:
                    return Wo(t), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, e = t.memoizedState, e !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
                case 4:
                    return Me(), null;
                case 10:
                    return Ca(t.type), null;
                case 22:
                case 23:
                    return Vo(t), Po(), e !== null && Ee(Ya), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
                case 24:
                    return Ca(Fa), null;
                default:
                    return null
            }
        }

        function Cl(e, t) {
            switch (oa(t), t.tag) {
                case 3:
                    Ca(Fa), Me();
                    break;
                case 26:
                case 27:
                case 5:
                    Pe(t);
                    break;
                case 4:
                    Me();
                    break;
                case 31:
                    t.memoizedState !== null && Vo(t);
                    break;
                case 13:
                    Vo(t);
                    break;
                case 19:
                    Wo(t);
                    break;
                case 10:
                    Ca(t.type);
                    break;
                case 22:
                case 23:
                    Vo(t), Po(), e !== null && Ee(Ya);
                    break;
                case 24:
                    Ca(Fa)
            }
        }

        function wl(e, t) {
            try {
                var n = t.updateQueue,
                    r = n === null ? null : n.lastEffect;
                if (r !== null) {
                    var i = r.next;
                    n = i;
                    do {
                        if ((n.tag & e) === e) {
                            r = void 0;
                            var a = n.create,
                                o = n.inst;
                            r = a(), o.destroy = r
                        }
                        n = n.next
                    } while (n !== i)
                }
            } catch (e) {
                Z(t, t.return, e)
            }
        }

        function Tl(e, t, n) {
            try {
                var r = t.updateQueue,
                    i = r === null ? null : r.lastEffect;
                if (i !== null) {
                    var a = i.next;
                    r = a;
                    do {
                        if ((r.tag & e) === e) {
                            var o = r.inst,
                                s = o.destroy;
                            if (s !== void 0) {
                                o.destroy = void 0, i = t;
                                var c = n,
                                    l = s;
                                try {
                                    l()
                                } catch (e) {
                                    Z(i, c, e)
                                }
                            }
                        }
                        r = r.next
                    } while (r !== a)
                }
            } catch (e) {
                Z(t, t.return, e)
            }
        }

        function El(e) {
            var t = e.updateQueue;
            if (t !== null) {
                var n = e.stateNode;
                try {
                    ko(t, n)
                } catch (t) {
                    Z(e, e.return, t)
                }
            }
        }

        function Dl(e, t, n) {
            n.props = Tc(e.type, e.memoizedProps), n.state = e.memoizedState;
            try {
                n.componentWillUnmount()
            } catch (n) {
                Z(e, t, n)
            }
        }

        function Ol(e, t) {
            try {
                var n = e.ref;
                if (n !== null) {
                    switch (e.tag) {
                        case 26:
                        case 27:
                        case 5:
                            var r = e.stateNode;
                            break;
                        case 30:
                            var i = e.stateNode,
                                a = Ci(e.memoizedProps, i);
                            (i.ref === null || i.ref.name !== a) && (i.ref = Pp(a)), r = i.ref;
                            break;
                        case 7:
                            if (e.stateNode === null) {
                                var o = new Fp(e);
                                f(e.child, !1, Qp, o, void 0, void 0), e.stateNode = o
                            }
                            r = e.stateNode;
                            break;
                        default:
                            r = e.stateNode
                    }
                    typeof n == `function` ? e.refCleanup = n(r) : n.current = r
                }
            } catch (n) {
                Z(e, t, n)
            }
        }

        function kl(e, t) {
            var n = e.ref,
                r = e.refCleanup;
            if (n !== null) {
                if (typeof r == `function`) try {
                    r()
                } catch (n) {
                    Z(e, t, n)
                } finally {
                    e.refCleanup = null, e = e.alternate, e != null && (e.refCleanup = null)
                } else if (typeof n == `function`) try {
                    n(null)
                } catch (n) {
                    Z(e, t, n)
                } else n.current = null
            }
        }

        function Al(e, t) {
            if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null)
                for (var n = 0; n < t.length; n++) em(e.stateNode, t[n])
        }

        function jl(e) {
            for (var t = e.return; t !== null && (Pl(t) && em(e.stateNode, t.stateNode), !Nl(t));) t = t.return
        }

        function Ml(e) {
            for (var t = e.return; t !== null && (Pl(t) && tm(e.stateNode, t.stateNode), !Nl(t));) t = t.return
        }

        function Nl(e) {
            return e.tag === 5 || e.tag === 3 || e.tag === 27
        }

        function Pl(e) {
            return e && e.tag === 7 && e.stateNode !== null
        }

        function Fl(e) {
            var t = e.type,
                n = e.memoizedProps,
                r = e.stateNode;
            try {
                switch (t) {
                    case `button`:
                    case `input`:
                    case `select`:
                    case `textarea`:
                        n.autoFocus && r.focus();
                        break;
                    case `img`:
                        n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet)
                }
            } catch (t) {
                Z(e, e.return, t)
            }
        }

        function Il(e, t, n) {
            try {
                var r = e.stateNode;
                ip(r, e.type, n, t), r[jt] = t
            } catch (t) {
                Z(e, e.return, t)
            }
        }

        function Ll(e) {
            return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && Sp(e.type) || e.tag === 4
        }

        function Rl(e) {
            e: for (;;) {
                for (; e.sibling === null;) {
                    if (e.return === null || Ll(e.return)) return null;
                    e = e.return
                }
                for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
                    if (e.tag === 27 && Sp(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
                    e.child.return = e, e = e.child
                }
                if (!(e.flags & 2)) return e.stateNode
            }
        }

        function zl(e, t, n, r) {
            var i = e.tag;
            if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === `HTML` ? n.ownerDocument.body : n).insertBefore(i, t) : (t = n.nodeType === 9 ? n.body : n.nodeName === `HTML` ? n.ownerDocument.body : n, t.appendChild(i), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = Cn)), Al(e, r), j = !0;
            else if (i !== 4 && (i === 27 && (Al(e, r), r = null, Sp(e.type) && (n = e.stateNode, t = null)), e = e.child, e !== null))
                for (zl(e, t, n, r), e = e.sibling; e !== null;) zl(e, t, n, r), e = e.sibling
        }

        function Bl(e, t, n, r) {
            var i = e.tag;
            if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), Al(e, r), j = !0;
            else if (i !== 4 && (i === 27 && (Al(e, r), r = null, Sp(e.type) && (n = e.stateNode)), e = e.child, e !== null))
                for (Bl(e, t, n, r), e = e.sibling; e !== null;) Bl(e, t, n, r), e = e.sibling
        }

        function Vl(e) {
            var t = e.stateNode,
                n = e.memoizedProps;
            try {
                for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
                np(t, r, n), t[At] = e, t[jt] = n
            } catch (t) {
                Z(e, e.return, t)
            }
        }
        var Hl = !1,
            Ul = null;

        function Wl(e) {
            (e.tag === 30 || e.subtreeFlags & 33554432) && (Hl = !0)
        }
        var Gl = null;

        function Kl() {
            var e = Gl;
            return Gl = null, e
        }
        var ql = 0;

        function Jl(e, t, n, r, i) {
            return ql = 0, Yl(e.child, t, n, r, i)
        }

        function Yl(e, t, n, r, i) {
            for (var a = !1; e !== null;) {
                if (e.tag === 5) {
                    var o = e.stateNode;
                    if (r !== null) {
                        var s = Op(o);
                        r.push(s), s.view && (a = !0)
                    } else a || Op(o).view && (a = !0);
                    Hl = !0, Tp(o, ql === 0 ? t : t + `_` + ql, n), ql++
                } else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || Yl(e.child, t, n, r, i) && (a = !0);
                e = e.sibling
            }
            return a
        }

        function Xl(e, t) {
            for (; e !== null;) e.tag === 5 ? Ep(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || Xl(e.child, t), e = e.sibling
        }

        function Zl(e) {
            if (e.subtreeFlags & 18874368)
                for (e = e.child; e !== null;) {
                    if ((e.tag !== 22 || e.memoizedState === null) && (Zl(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
                        var t = e.memoizedProps;
                        if (t.name == null || t.name === `auto`) throw Error(i(544));
                        var n = t.name;
                        t = Ti(t.default, t.share), t !== `none` && (Jl(e, n, t, null, !1) || Xl(e.child, !1))
                    }
                    e = e.sibling
                }
        }

        function Ql(e, t) {
            if (e.tag === 30) {
                var n = e.stateNode,
                    r = e.memoizedProps,
                    i = Ci(r, n),
                    a = Ti(r.default, n.paired ? r.share : r.enter);
                a === `none` ? Zl(e) : Jl(e, i, a, null, !1) ? (Zl(e), n.paired || t || Nd(e, r.onEnter)) : Xl(e.child, !1)
            } else if (e.subtreeFlags & 33554432)
                for (e = e.child; e !== null;) Ql(e, t), e = e.sibling;
            else Zl(e)
        }

        function $l(e) {
            if (Ul !== null && Ul.size !== 0) {
                var t = Ul;
                if (e.subtreeFlags & 18874368)
                    for (e = e.child; e !== null;) {
                        if (e.tag !== 22 || e.memoizedState === null) {
                            if (e.tag === 30 && e.flags & 18874368) {
                                var n = e.memoizedProps,
                                    r = n.name;
                                if (r != null && r !== `auto`) {
                                    var i = t.get(r);
                                    if (i !== void 0) {
                                        var a = Ti(n.default, n.share);
                                        if (a !== `none` && (Jl(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, Nd(e, n.onShare)) : Xl(e.child, !1)), t.delete(r), t.size === 0) break
                                    }
                                }
                            }
                            $l(e)
                        }
                        e = e.sibling
                    }
            }
        }

        function eu(e) {
            if (e.tag === 30) {
                var t = e.memoizedProps,
                    n = Ci(t, e.stateNode),
                    r = Ul === null ? void 0 : Ul.get(n),
                    i = Ti(t.default, r === void 0 ? t.exit : t.share);
                i !== `none` && (Jl(e, n, i, null, !1) ? r === void 0 ? Nd(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, Ul.delete(n), Nd(e, t.onShare)) : Xl(e.child, !1)), Ul !== null && $l(e)
            } else if (e.subtreeFlags & 33554432)
                for (e = e.child; e !== null;) eu(e), e = e.sibling;
            else Ul !== null && $l(e)
        }

        function tu(e) {
            for (e = e.child; e !== null;) {
                if (e.tag === 30) {
                    var t = e.memoizedProps,
                        n = Ci(t, e.stateNode);
                    t = Ti(t.default, t.update), e.flags &= -5, t !== `none` && Jl(e, n, t, e.memoizedState = [], !1)
                } else e.subtreeFlags & 33554432 && tu(e);
                e = e.sibling
            }
        }

        function nu(e) {
            if (e.subtreeFlags & 18874368)
                for (e = e.child; e !== null;) {
                    if (e.tag !== 22 || e.memoizedState === null) {
                        if (e.tag === 30 && e.flags & 18874368) {
                            var t = e.stateNode;
                            t.paired !== null && (t.paired = null, Xl(e.child, !1))
                        }
                        nu(e)
                    }
                    e = e.sibling
                }
        }

        function ru(e) {
            if (e.tag === 30) e.stateNode.paired = null, Xl(e.child, !1), nu(e);
            else if (e.subtreeFlags & 33554432)
                for (e = e.child; e !== null;) ru(e), e = e.sibling;
            else nu(e)
        }

        function iu(e) {
            for (e = e.child; e !== null;) e.tag === 30 ? Xl(e.child, !1) : e.subtreeFlags & 33554432 && iu(e), e = e.sibling
        }

        function au(e, t, n, r, i, a, o) {
            for (var s = !1; t !== null;) {
                if (t.tag === 5) {
                    var c = t.stateNode;
                    if (a !== null && ql < a.length) {
                        var l = a[ql],
                            u = Op(c);
                        (l.view || u.view) && (s = !0);
                        var d;
                        if (d = !(e.flags & 4)) {
                            if (u.clip) d = !0;
                            else {
                                d = l.rect;
                                var f = u.rect;
                                d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width
                            }
                        }
                        d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32)
                    } else e.flags |= 32;
                    e.flags & 4 && Tp(c, ql === 0 ? n : n + `_` + ql, i), s && e.flags & 4 || (Gl === null && (Gl = []), Gl.push(c, ql === 0 ? r : r + `_` + ql, t.memoizedProps)), ql++
                } else(t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : au(e, t.child, n, r, i, a, o) && (s = !0));
                t = t.sibling
            }
            return s
        }

        function ou(e, t) {
            for (e = e.child; e !== null;) {
                if (e.tag === 30) {
                    var n = e.memoizedProps,
                        r = e.stateNode,
                        i = Ci(n, r),
                        a = Ti(n.default, n.update);
                    if (t) {
                        r = r.clones;
                        var o = r === null ? null : r.map(kp)
                    } else o = e.memoizedState, e.memoizedState = null;
                    r = e;
                    var s = e.child;
                    ql = 0, i = au(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || Nd(e, n.onUpdate))
                } else e.subtreeFlags & 33554432 && ou(e, t);
                e = e.sibling
            }
        }
        var su = !1,
            H = !1,
            cu = !1,
            lu = !1,
            uu = typeof WeakSet == `function` ? WeakSet : Set,
            du = null,
            fu = !1,
            pu = !1,
            mu = !1,
            hu = !1;

        function gu(e, t, n) {
            if (e = e.containerInfo, sp = gh, e = Qr(e), $r(e)) {
                if (`selectionStart` in e) var r = {
                    start: e.selectionStart,
                    end: e.selectionEnd
                };
                else e: {
                    r = (r = e.ownerDocument) && r.defaultView || window;
                    var i = r.getSelection && r.getSelection();
                    if (i && i.rangeCount !== 0) {
                        r = i.anchorNode;
                        var a = i.anchorOffset,
                            o = i.focusNode;
                        i = i.focusOffset;
                        try {
                            r.nodeType, o.nodeType
                        } catch {
                            r = null;
                            break e
                        }
                        var s = 0,
                            c = -1,
                            l = -1,
                            u = 0,
                            d = 0,
                            f = e,
                            p = null;
                        t: for (;;) {
                            for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
                            for (;;) {
                                if (f === e) break t;
                                if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
                                f = p, p = f.parentNode
                            }
                            f = m
                        }
                        r = c === -1 || l === -1 ? null : {
                            start: c,
                            end: l
                        }
                    } else r = null
                }
                r ||= {
                    start: 0,
                    end: 0
                }
            } else r = null;
            for (cp = {
                    focusedElem: e,
                    selectionRange: r
                }, gh = !1, n = (n & 335544064) === n, du = t, t = n ? 9270 : 1024; du !== null;) {
                if (e = du, n && (r = e.deletions, r !== null))
                    for (a = 0; a < r.length; a++) n && eu(r[a]);
                if (e.alternate === null && e.flags & 2) n && Wl(e), _u(n);
                else {
                    if (e.tag === 22) {
                        if (r = e.alternate, e.memoizedState !== null) {
                            r !== null && r.memoizedState === null && n && eu(r), _u(n);
                            continue
                        }
                        if (r !== null && r.memoizedState !== null) {
                            n && Wl(e), _u(n);
                            continue
                        }
                    }
                    r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, du = r) : (n && tu(e), _u(n))
                }
            }
            Ul = null
        }

        function _u(e) {
            for (; du !== null;) {
                var t = du,
                    n = e,
                    r = t.alternate,
                    a = t.flags;
                switch (t.tag) {
                    case 0:
                    case 11:
                    case 15:
                        break;
                    case 1:
                        if (a & 1024 && r !== null) {
                            n = void 0, a = r.memoizedProps, r = r.memoizedState;
                            var o = t.stateNode;
                            try {
                                var s = Tc(t.type, a);
                                n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n
                            } catch (e) {
                                Z(t, t.return, e)
                            }
                        }
                        break;
                    case 3:
                        if (a & 1024) {
                            if (r = t.stateNode.containerInfo, n = r.nodeType, n === 9) nm(r);
                            else if (n === 1) switch (r.nodeName) {
                                case `HEAD`:
                                case `HTML`:
                                case `BODY`:
                                    nm(r);
                                    break;
                                default:
                                    r.textContent = ``
                            }
                        }
                        break;
                    case 5:
                    case 26:
                    case 27:
                    case 6:
                    case 4:
                    case 17:
                        break;
                    case 30:
                        n && r !== null && (n = Ci(r.memoizedProps, r.stateNode), a = t.memoizedProps, a = Ti(a.default, a.update), a !== `none` && Jl(r, n, a, r.memoizedState = [], !0));
                        break;
                    default:
                        if (a & 1024) throw Error(i(163))
                }
                if (r = t.sibling, r !== null) {
                    r.return = t.return, du = r;
                    break
                }
                du = t.return
            }
        }

        function vu(e, t, n) {
            var r = n.flags;
            switch (n.tag) {
                case 0:
                case 11:
                case 15:
                    Lu(e, n), r & 4 && wl(5, n);
                    break;
                case 1:
                    if (Lu(e, n), r & 4) {
                        if (e = n.stateNode, t === null) try {
                            e.componentDidMount()
                        } catch (e) {
                            Z(n, n.return, e)
                        } else {
                            var i = Tc(n.type, t.memoizedProps);
                            t = t.memoizedState;
                            try {
                                e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate)
                            } catch (e) {
                                Z(n, n.return, e)
                            }
                        }
                    }
                    r & 64 && El(n), r & 512 && Ol(n, n.return);
                    break;
                case 3:
                    if (Lu(e, n), r & 64 && (e = n.updateQueue, e !== null)) {
                        if (t = null, n.child !== null) switch (n.child.tag) {
                            case 27:
                            case 5:
                            case 1:
                                t = n.child.stateNode
                        }
                        try {
                            ko(e, t)
                        } catch (e) {
                            Z(n, n.return, e)
                        }
                    }
                    break;
                case 27:
                    t === null && r & 4 && Vl(n);
                case 26:
                case 5:
                    Lu(e, n), t === null && r & 4 && Fl(n), r & 512 && Ol(n, n.return);
                    break;
                case 12:
                    Lu(e, n);
                    break;
                case 31:
                    Lu(e, n), r & 4 && Eu(e, n);
                    break;
                case 13:
                    Lu(e, n), r & 4 && Du(e, n), r & 64 && (e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null && (n = _f.bind(null, n), cm(e, n))));
                    break;
                case 22:
                    if (r = n.memoizedState !== null || su, !r) {
                        var a = t !== null && t.memoizedState !== null || H;
                        t = su, i = H, su = r, (H = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), zu(e, n, r)) : Lu(e, n), su = t, H = i
                    }
                    break;
                case 30:
                    Lu(e, n), r & 512 && Ol(n, n.return);
                    break;
                case 7:
                    r & 512 && Ol(n, n.return);
                default:
                    Lu(e, n)
            }
        }

        function yu(e, t) {
            for (e = e.child; e !== null;) bu(e, t), e = e.sibling
        }

        function bu(e, t) {
            switch (e.tag) {
                case 5:
                case 26:
                    try {
                        var n = e.stateNode;
                        if (t) {
                            var r = n.style;
                            typeof r.setProperty == `function` ? r.setProperty(`display`, `none`, `important`) : r.display = `none`
                        } else {
                            var i = e.stateNode,
                                a = e.memoizedProps.style,
                                o = a != null && a.hasOwnProperty(`display`) ? a.display : null;
                            i.style.display = o == null || typeof o == `boolean` ? `` : (`` + o).trim()
                        }
                    } catch (t) {
                        Z(e, e.return, t)
                    }
                    xu(e, t);
                    break;
                case 6:
                    try {
                        e.stateNode.nodeValue = t ? `` : e.memoizedProps, j = !0
                    } catch (t) {
                        Z(e, e.return, t)
                    }
                    break;
                case 18:
                    try {
                        var s = e.stateNode;
                        t ? wp(s, !0) : wp(e.stateNode, !1)
                    } catch (t) {
                        Z(e, e.return, t)
                    }
                    break;
                case 22:
                case 23:
                    e.memoizedState === null && yu(e, t);
                    break;
                default:
                    yu(e, t)
            }
        }

        function xu(e, t) {
            if (e.subtreeFlags & 67108864)
                for (e = e.child; e !== null;) {
                    e: {
                        var n = e,
                            r = t;
                        switch (n.tag) {
                            case 4:
                                bu(n, r);
                                break e;
                            case 22:
                                n.memoizedState === null && xu(n, r);
                                break e;
                            default:
                                xu(n, r)
                        }
                    }
                    e = e.sibling
                }
        }

        function Su(e) {
            var t = e.alternate;
            t !== null && (e.alternate = null, Su(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && Lt(t)), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null
        }
        var U = null,
            Cu = !1;

        function wu(e, t, n) {
            for (n = n.child; n !== null;) Tu(e, t, n), n = n.sibling
        }

        function Tu(e, t, n) {
            if (rt && typeof rt.onCommitFiberUnmount == `function`) try {
                rt.onCommitFiberUnmount(nt, n)
            } catch {}
            switch (n.tag) {
                case 26:
                    H || kl(n, t), wu(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !H && (n = n.stateNode, n.parentNode.removeChild(n));
                    break;
                case 27:
                    H || kl(n, t), Ml(n);
                    var r = U,
                        i = Cu;
                    Sp(n.type) && (U = n.stateNode, Cu = !1), wu(e, t, n), gm(n.stateNode, n.type, n.memoizedProps), U = r, Cu = i;
                    break;
                case 5:
                    H || kl(n, t), Ml(n);
                case 6:
                    if (n.tag === 6 && Ml(n), r = U, i = Cu, U = null, wu(e, t, n), U = r, Cu = i, U !== null) {
                        if (Cu) try {
                            (U.nodeType === 9 ? U.body : U.nodeName === `HTML` ? U.ownerDocument.body : U).removeChild(n.stateNode), j = !0
                        } catch (e) {
                            Z(n, t, e)
                        } else try {
                            U.removeChild(n.stateNode), j = !0
                        } catch (e) {
                            Z(n, t, e)
                        }
                    }
                    break;
                case 18:
                    U !== null && (Cu ? (e = U, Cp(e.nodeType === 9 ? e.body : e.nodeName === `HTML` ? e.ownerDocument.body : e, n.stateNode), Hh(e)) : Cp(U, n.stateNode));
                    break;
                case 4:
                    r = U, i = Cu, U = n.stateNode.containerInfo, Cu = !0, wu(e, t, n), U = r, Cu = i;
                    break;
                case 0:
                case 11:
                case 14:
                case 15:
                    Tl(2, n, t), H || Tl(4, n, t), wu(e, t, n);
                    break;
                case 1:
                    H || (kl(n, t), r = n.stateNode, typeof r.componentWillUnmount == `function` && Dl(n, t, r)), wu(e, t, n);
                    break;
                case 21:
                    wu(e, t, n);
                    break;
                case 22:
                    H = (r = H) || n.memoizedState !== null, wu(e, t, n), H = r;
                    break;
                case 30:
                    kl(n, t), wu(e, t, n);
                    break;
                case 7:
                    H || kl(n, t), wu(e, t, n);
                    break;
                default:
                    wu(e, t, n)
            }
        }

        function Eu(e, t) {
            if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null))) {
                e = e.dehydrated;
                try {
                    Hh(e)
                } catch (e) {
                    Z(t, t.return, e)
                }
            }
        }

        function Du(e, t) {
            if (t.memoizedState === null && (e = t.alternate, e !== null && (e = e.memoizedState, e !== null && (e = e.dehydrated, e !== null)))) try {
                Hh(e)
            } catch (e) {
                Z(t, t.return, e)
            }
        }

        function Ou(e) {
            switch (e.tag) {
                case 31:
                case 13:
                case 19:
                    var t = e.stateNode;
                    return t === null && (t = e.stateNode = new uu), t;
                case 22:
                    return e = e.stateNode, t = e._retryCache, t === null && (t = e._retryCache = new uu), t;
                default:
                    throw Error(i(435, e.tag))
            }
        }

        function ku(e, t) {
            var n = Ou(e);
            t.forEach(function(t) {
                if (!n.has(t)) {
                    n.add(t);
                    var r = vf.bind(null, e, t);
                    t.then(r, r)
                }
            })
        }

        function Au(e, t, n) {
            var r = t.deletions;
            if (r !== null)
                for (var a = 0; a < r.length; a++) {
                    var o = r[a],
                        s = e,
                        c = t,
                        l = c;
                    e: for (; l !== null;) {
                        switch (l.tag) {
                            case 27:
                                if (Sp(l.type)) {
                                    U = l.stateNode, Cu = !1;
                                    break e
                                }
                                break;
                            case 5:
                                U = l.stateNode, Cu = !1;
                                break e;
                            case 3:
                            case 4:
                                U = l.stateNode.containerInfo, Cu = !0;
                                break e
                        }
                        l = l.return
                    }
                    if (U === null) throw Error(i(160));
                    Tu(s, c, o), U = null, Cu = !1, s = o.alternate, s !== null && (s.return = null), o.return = null
                }
            if (t.subtreeFlags & 13886)
                for (t = t.child; t !== null;) Mu(t, e, n), t = t.sibling
        }
        var ju = null;

        function Mu(e, t, n) {
            var r = e.alternate,
                a = e.flags;
            switch (e.tag) {
                case 0:
                case 11:
                case 14:
                case 15:
                    if (a & 4 && (r = e.updateQueue, r = r === null ? null : r.events, r !== null))
                        for (var o = 0; o < r.length; o++) {
                            var s = r[o];
                            s.ref.impl = s.nextImpl
                        }
                    Au(t, e, n), Nu(e), a & 4 && (Tl(3, e, e.return), wl(3, e), Tl(5, e, e.return));
                    break;
                case 1:
                    Au(t, e, n), Nu(e), a & 512 && (H || r === null || kl(r, r.return)), a & 64 && su && (e = e.updateQueue, e !== null && (t = e.callbacks, t !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t))));
                    break;
                case 26:
                    if (o = ju, Au(t, e, n), Nu(e), a & 512 && (H || r === null || kl(r, r.return)), a & 4) {
                        if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
                            if (n === null) {
                                if (e.stateNode === null) {
                                    if (su) e.stateNode = fp(e.type, e.memoizedProps, t.containerInfo, e);
                                    else {
                                        e: {
                                            t = e.type,
                                            n = e.memoizedProps,
                                            a = o.ownerDocument || o;t: switch (t) {
                                                case `title`:
                                                    r = a.getElementsByTagName(`title`)[0], (!r || r[Ft] || r[At] || r.namespaceURI === `http://www.w3.org/2000/svg` || r.hasAttribute(`itemprop`)) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector(`head > title`))), np(r, t, n), r[At] = e, Ht(r), t = r;
                                                    break e;
                                                case `link`:
                                                    if (o = Gm(`link`, `href`, a).get(t + (n.href || ``))) {
                                                        for (s = 0; s < o.length; s++)
                                                            if (r = o[s], r.getAttribute(`href`) === (n.href == null || n.href === `` ? null : n.href) && r.getAttribute(`rel`) === (n.rel == null ? null : n.rel) && r.getAttribute(`title`) === (n.title == null ? null : n.title) && r.getAttribute(`crossorigin`) === (n.crossOrigin == null ? null : n.crossOrigin)) {
                                                                o.splice(s, 1);
                                                                break t
                                                            }
                                                    }
                                                    r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
                                                    break;
                                                case `meta`:
                                                    if (o = Gm(`meta`, `content`, a).get(t + (n.content || ``))) {
                                                        for (s = 0; s < o.length; s++)
                                                            if (r = o[s], r.getAttribute(`content`) === (n.content == null ? null : `` + n.content) && r.getAttribute(`name`) === (n.name == null ? null : n.name) && r.getAttribute(`property`) === (n.property == null ? null : n.property) && r.getAttribute(`http-equiv`) === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute(`charset`) === (n.charSet == null ? null : n.charSet)) {
                                                                o.splice(s, 1);
                                                                break t
                                                            }
                                                    }
                                                    r = a.createElement(t), np(r, t, n), a.head.appendChild(r);
                                                    break;
                                                default:
                                                    throw Error(i(468, t))
                                            }
                                            r[At] = e,
                                            Ht(r),
                                            t = r
                                        }
                                        e.stateNode = t
                                    }
                                } else su || Km(o, e.type, e.stateNode)
                            } else e.stateNode = Bm(o, n, e.memoizedProps)
                        } else a === n ? n === null && e.stateNode !== null && Il(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode, t === null || H || t.parentNode.removeChild(t)) : a.count--, n === null ? su || Km(o, e.type, e.stateNode) : Bm(o, n, e.memoizedProps))
                    }
                    break;
                case 27:
                    Au(t, e, n), Nu(e), a & 512 && (H || r === null || kl(r, r.return)), r !== null && a & 4 && Il(e, e.memoizedProps, r.memoizedProps);
                    break;
                case 5:
                    if (o = cu, cu = !1, Au(t, e, n), cu = o, Nu(e), a & 512 && (H || r === null || kl(r, r.return)), e.flags & 32) {
                        t = e.stateNode;
                        try {
                            gn(t, ``), j = !0
                        } catch (t) {
                            Z(e, e.return, t)
                        }
                    }
                    a & 4 && e.stateNode != null && (t = e.memoizedProps, Il(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (lu = !0);
                    break;
                case 6:
                    if (Au(t, e, n), Nu(e), a & 4) {
                        if (e.stateNode === null) throw Error(i(162));
                        t = e.memoizedProps, n = e.stateNode;
                        try {
                            n.nodeValue = t, j = !0
                        } catch (t) {
                            Z(e, e.return, t)
                        }
                    }
                    break;
                case 3:
                    if (j = !1, Wm = null, o = ju, ju = bm(t.containerInfo), Au(t, e, n), ju = o, Nu(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
                        Hh(t.containerInfo)
                    } catch (t) {
                        Z(e, e.return, t)
                    }
                    lu && (lu = !1, Pu(e)), j = !1;
                    break;
                case 4:
                    a = cu, cu = su, r = Qt(), o = ju, ju = bm(e.stateNode.containerInfo), Au(t, e, n), Nu(e), ju = o, j && pu && (mu = !0), j = r, cu = a;
                    break;
                case 12:
                    Au(t, e, n), Nu(e);
                    break;
                case 31:
                    Au(t, e, n), Nu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ku(e, t)));
                    break;
                case 13:
                    Au(t, e, n), Nu(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (hd = qe()), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ku(e, t)));
                    break;
                case 22:
                    o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
                    var c = su,
                        l = H,
                        u = cu;
                    su = c || o, cu = u || o, H = l || s, Au(t, e, n), H = l, cu = u, su = c, Nu(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || su || H || (t = s || H, n = su, r = H, su = o || su, H = t, Ru(e, 2), su = n, H = r), !o && cu || yu(e, o)), a & 4 && (t = e.updateQueue, t !== null && (n = t.retryQueue, n !== null && (t.retryQueue = null, ku(e, n))));
                    break;
                case 19:
                    Au(t, e, n), Nu(e), a & 4 && (t = e.updateQueue, t !== null && (e.updateQueue = null, ku(e, t)));
                    break;
                case 30:
                    a & 512 && (H || r === null || kl(r, r.return)), a = Qt(), o = pu, s = (n & 335544064) === n, c = e.memoizedProps, pu = s && Ti(c.default, c.update) !== `none`, Au(t, e, n), Nu(e), s && r !== null && j && (e.flags |= 4), pu = o, j = a;
                    break;
                case 21:
                    break;
                case 7:
                    a & 512 && (H || r === null || kl(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
                default:
                    Au(t, e, n), Nu(e)
            }
        }

        function Nu(e) {
            var t = e.flags;
            if (t & 2) {
                try {
                    for (var n, r = e.return; r !== null;) {
                        if (Ll(r)) {
                            n = r;
                            break
                        }
                        r = r.return
                    }
                    r = null;
                    for (var a = e.return; a !== null;) {
                        if (Pl(a)) {
                            var o = a.stateNode;
                            r === null ? r = [o] : r.push(o)
                        }
                        if (Nl(a)) break;
                        a = a.return
                    }
                    var s = r;
                    if (n == null) throw Error(i(160));
                    switch (n.tag) {
                        case 27:
                            var c = n.stateNode;
                            Bl(e, Rl(e), c, s);
                            break;
                        case 5:
                            var l = n.stateNode;
                            n.flags & 32 && (gn(l, ``), n.flags &= -33), Bl(e, Rl(e), l, s);
                            break;
                        case 3:
                        case 4:
                            var u = n.stateNode.containerInfo;
                            zl(e, Rl(e), u, s);
                            break;
                        default:
                            throw Error(i(161))
                    }
                } catch (t) {
                    Z(e, e.return, t)
                }
                e.flags &= -3
            }
            t & 4096 && (e.flags &= -4097)
        }

        function Pu(e) {
            if (e.subtreeFlags & 1024)
                for (e = e.child; e !== null;) {
                    var t = e;
                    Pu(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, gh = !0, t.reset(), gh = !1), e = e.sibling
                }
        }

        function Fu(e, t) {
            if (t.subtreeFlags & 9270)
                for (t = t.child; t !== null;) Iu(t, e), t = t.sibling;
            else ou(t, !1)
        }

        function Iu(e, t) {
            var n = e.alternate;
            if (n === null) Ql(e, !1);
            else switch (e.tag) {
                case 3:
                    if (hu = fu = !1, Kl(), Fu(t, e), !fu && !mu) {
                        if (e = Gl, e !== null)
                            for (var r = 0; r < e.length; r += 3) {
                                n = e[r];
                                var i = e[r + 1];
                                Ep(n, e[r + 2]), n = n.ownerDocument.documentElement, n !== null && n.animate({
                                    opacity: [0, 0],
                                    pointerEvents: [`none`, `none`]
                                }, {
                                    duration: 0,
                                    fill: `forwards`,
                                    pseudoElement: `::view-transition-group(` + i + `)`
                                })
                            }
                        e = t.containerInfo, e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === `` && (e.style.viewTransitionName = `none`, e.animate({
                            opacity: [0, 0],
                            pointerEvents: [`none`, `none`]
                        }, {
                            duration: 0,
                            fill: `forwards`,
                            pseudoElement: `::view-transition-group(root)`
                        }), e.animate({
                            width: [0, 0],
                            height: [0, 0]
                        }, {
                            duration: 0,
                            fill: `forwards`,
                            pseudoElement: `::view-transition`
                        })), hu = !0
                    }
                    Gl = null;
                    break;
                case 5:
                    Fu(t, e);
                    break;
                case 4:
                    r = fu, fu = !1, Fu(t, e), fu && (mu = !0), fu = r;
                    break;
                case 22:
                    e.memoizedState === null && (n.memoizedState === null ? Fu(t, e) : Ql(e, !1));
                    break;
                case 30:
                    r = fu, i = Kl(), fu = !1, Fu(t, e), fu && (e.flags |= 4);
                    var a = e.memoizedProps,
                        o = e.stateNode;
                    t = Ci(a, o), o = Ci(n.memoizedProps, o);
                    var s = Ti(a.default, a.update);
                    s === `none` ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, ql = 0, t = au(e, n, t, o, s, a, !0), ql !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (Nd(e, e.memoizedProps.onUpdate), Gl = i) : i !== null && (i.push.apply(i, Gl), Gl = i), fu = e.flags & 32 ? !0 : r;
                    break;
                default:
                    Fu(t, e)
            }
        }

        function Lu(e, t) {
            if (t.subtreeFlags & 8772)
                for (t = t.child; t !== null;) vu(e, t.alternate, t), t = t.sibling
        }

        function Ru(e, t) {
            for (e = e.child; e !== null;) {
                var n = e,
                    r = t;
                switch (n.tag) {
                    case 0:
                    case 11:
                    case 14:
                    case 15:
                        Tl(4, n, n.return), Ru(n, r);
                        break;
                    case 1:
                        kl(n, n.return);
                        var i = n.stateNode;
                        typeof i.componentWillUnmount == `function` && Dl(n, n.return, i), Ru(n, r);
                        break;
                    case 27:
                        r & 2 && gm(n.stateNode, n.type, n.memoizedProps);
                    case 5:
                        kl(n, n.return), n.tag !== 5 && n.tag !== 27 || Ml(n), Ru(n, r);
                        break;
                    case 6:
                        Ml(n);
                        break;
                    case 26:
                        kl(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || H || i.parentNode.removeChild(i), Ru(n, r);
                        break;
                    case 22:
                        n.memoizedState === null && Ru(n, r);
                        break;
                    case 30:
                        kl(n, n.return), Ru(n, r);
                        break;
                    case 7:
                        kl(n, n.return);
                    default:
                        Ru(n, r)
                }
                e = e.sibling
            }
        }

        function zu(e, t, n) {
            for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
                var r = t.alternate,
                    i = e,
                    a = t,
                    o = a.flags,
                    s = !!(n & 1);
                switch (a.tag) {
                    case 0:
                    case 11:
                    case 15:
                        zu(i, a, n), wl(4, a);
                        break;
                    case 1:
                        if (zu(i, a, n), r = a, i = r.stateNode, typeof i.componentDidMount == `function`) try {
                            i.componentDidMount()
                        } catch (e) {
                            Z(r, r.return, e)
                        }
                        if (r = a, i = r.updateQueue, i !== null) {
                            var c = r.stateNode;
                            try {
                                var l = i.shared.hiddenCallbacks;
                                if (l !== null)
                                    for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) Oo(l[i], c)
                            } catch (e) {
                                Z(r, r.return, e)
                            }
                        }
                        s && o & 64 && El(a), Ol(a, a.return);
                        break;
                    case 27:
                        n & 2 && Vl(a);
                    case 5:
                        a.tag !== 5 && a.tag !== 27 || jl(a), zu(i, a, n), s && r === null && o & 4 && Fl(a), Ol(a, a.return);
                        break;
                    case 6:
                        jl(a);
                        break;
                    case 26:
                        c = a.stateNode, a.memoizedState !== null || c === null || su || Km(bm(c.ownerDocument), a.type, c), zu(i, a, n), s && r === null && o & 4 && Fl(a), Ol(a, a.return);
                        break;
                    case 12:
                        zu(i, a, n);
                        break;
                    case 31:
                        zu(i, a, n), s && o & 4 && Eu(i, a);
                        break;
                    case 13:
                        zu(i, a, n), s && o & 4 && Du(i, a);
                        break;
                    case 22:
                        a.memoizedState === null && zu(i, a, n), Ol(a, a.return);
                        break;
                    case 30:
                        zu(i, a, n), Ol(a, a.return);
                        break;
                    case 7:
                        Ol(a, a.return);
                    default:
                        zu(i, a, n)
                }
                t = t.sibling
            }
        }

        function Bu(e, t) {
            var n = null;
            e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && La(n))
        }

        function Vu(e, t) {
            e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== e && (t.refCount++, e != null && La(e))
        }

        function Hu(e, t, n, r) {
            var i = (n & 335544064) === n;
            if (t.subtreeFlags & (i ? 10262 : 10256))
                for (t = t.child; t !== null;) Uu(e, t, n, r), t = t.sibling;
            else i && iu(t)
        }

        function Uu(e, t, n, r) {
            var i = (n & 335544064) === n;
            i && t.alternate === null && t.return !== null && t.return.alternate !== null && ru(t);
            var a = t.flags;
            switch (t.tag) {
                case 0:
                case 11:
                case 15:
                    Hu(e, t, n, r), a & 2048 && wl(9, t);
                    break;
                case 1:
                    Hu(e, t, n, r);
                    break;
                case 3:
                    Hu(e, t, n, r), i && hu && (e = e.containerInfo, e = e.nodeType === 9 ? e.body : e.nodeName === `HTML` ? e.ownerDocument.body : e, e.style.viewTransitionName === `root` && (e.style.viewTransitionName = ``), e = e.ownerDocument.documentElement, e !== null && e.style.viewTransitionName === `none` && (e.style.viewTransitionName = ``)), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== a && (t.refCount++, a != null && La(a)));
                    break;
                case 12:
                    if (a & 2048) {
                        Hu(e, t, n, r), a = t.stateNode;
                        try {
                            var o = t.memoizedProps,
                                s = o.id,
                                c = o.onPostCommit;
                            typeof c == `function` && c(s, t.alternate === null ? `mount` : `update`, a.passiveEffectDuration, -0)
                        } catch (e) {
                            Z(t, t.return, e)
                        }
                    } else Hu(e, t, n, r);
                    break;
                case 31:
                case 13:
                    Hu(e, t, n, r);
                    break;
                case 23:
                    break;
                case 22:
                    o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && ru(t), o._visibility & 2 ? Hu(e, t, n, r) : (o._visibility |= 2, Wu(e, t, n, r, !!(t.subtreeFlags & 10256) || !1))) : (i && s !== null && s.memoizedState === null && ru(s), o._visibility & 2 ? Hu(e, t, n, r) : Gu(e, t)), a & 2048 && Bu(s, t);
                    break;
                case 24:
                    Hu(e, t, n, r), a & 2048 && Vu(t.alternate, t);
                    break;
                case 30:
                    i && (a = t.alternate, a !== null && (Xl(a.child, !0), Xl(t.child, !0))), Hu(e, t, n, r);
                    break;
                default:
                    Hu(e, t, n, r)
            }
        }

        function Wu(e, t, n, r, i) {
            for (i &&= !!(t.subtreeFlags & 10256) || !1, t = t.child; t !== null;) {
                var a = e,
                    o = t,
                    s = n,
                    c = r,
                    l = o.flags;
                switch (o.tag) {
                    case 0:
                    case 11:
                    case 15:
                        Wu(a, o, s, c, i), wl(8, o);
                        break;
                    case 23:
                        break;
                    case 22:
                        var u = o.stateNode;
                        o.memoizedState === null ? (u._visibility |= 2, Wu(a, o, s, c, i)) : u._visibility & 2 ? Wu(a, o, s, c, i) : Gu(a, o), i && l & 2048 && Bu(o.alternate, o);
                        break;
                    case 24:
                        Wu(a, o, s, c, i), i && l & 2048 && Vu(o.alternate, o);
                        break;
                    default:
                        Wu(a, o, s, c, i)
                }
                t = t.sibling
            }
        }

        function Gu(e, t) {
            if (t.subtreeFlags & 10256)
                for (t = t.child; t !== null;) {
                    var n = e,
                        r = t,
                        i = r.flags;
                    switch (r.tag) {
                        case 22:
                            Gu(n, r), i & 2048 && Bu(r.alternate, r);
                            break;
                        case 24:
                            Gu(n, r), i & 2048 && Vu(r.alternate, r);
                            break;
                        default:
                            Gu(n, r)
                    }
                    t = t.sibling
                }
        }
        var Ku = 8192;

        function qu(e, t, n) {
            if (e.subtreeFlags & Ku)
                for (e = e.child; e !== null;) Ju(e, t, n), e = e.sibling
        }

        function Ju(e, t, n) {
            switch (e.tag) {
                case 26:
                    qu(e, t, n), e.flags & Ku && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && Zm(n, e)) : Qm(n, ju, e.memoizedState, e.memoizedProps));
                    break;
                case 5:
                    qu(e, t, n), e.flags & Ku && (e = e.stateNode, (t & 335544128) === t && Zm(n, e));
                    break;
                case 3:
                case 4:
                    var r = ju;
                    ju = bm(e.stateNode.containerInfo), qu(e, t, n), ju = r;
                    break;
                case 22:
                    e.memoizedState === null && (r = e.alternate, r !== null && r.memoizedState !== null ? (r = Ku, Ku = 16777216, qu(e, t, n), Ku = r) : qu(e, t, n));
                    break;
                case 30:
                    if ((e.flags & Ku) !== 0 && (r = e.memoizedProps.name, r != null && r !== `auto`)) {
                        var i = e.stateNode;
                        i.paired = null, Ul === null && (Ul = new Map), Ul.set(r, i)
                    }
                    qu(e, t, n);
                    break;
                default:
                    qu(e, t, n)
            }
        }

        function Yu(e) {
            var t = e.alternate;
            if (t !== null && (e = t.child, e !== null)) {
                t.child = null;
                do t = e.sibling, e.sibling = null, e = t; while (e !== null)
            }
        }

        function Xu(e) {
            var t = e.deletions;
            if (e.flags & 16) {
                if (t !== null)
                    for (var n = 0; n < t.length; n++) {
                        var r = t[n];
                        du = r, $u(r, e)
                    }
                Yu(e)
            }
            if (e.subtreeFlags & 10256)
                for (e = e.child; e !== null;) Zu(e), e = e.sibling
        }

        function Zu(e) {
            switch (e.tag) {
                case 0:
                case 11:
                case 15:
                    Xu(e), e.flags & 2048 && Tl(9, e, e.return);
                    break;
                case 3:
                case 12:
                    Xu(e);
                    break;
                case 22:
                    var t = e.stateNode;
                    e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, Qu(e)) : Xu(e);
                    break;
                default:
                    Xu(e)
            }
        }

        function Qu(e) {
            var t = e.deletions;
            if (e.flags & 16) {
                if (t !== null)
                    for (var n = 0; n < t.length; n++) {
                        var r = t[n];
                        du = r, $u(r, e)
                    }
                Yu(e)
            }
            for (e = e.child; e !== null;) {
                switch (t = e, t.tag) {
                    case 0:
                    case 11:
                    case 15:
                        Tl(8, t, t.return), Qu(t);
                        break;
                    case 22:
                        n = t.stateNode, n._visibility & 2 && (n._visibility &= -3, Qu(t));
                        break;
                    default:
                        Qu(t)
                }
                e = e.sibling
            }
        }

        function $u(e, t) {
            for (; du !== null;) {
                var n = du;
                switch (n.tag) {
                    case 0:
                    case 11:
                    case 15:
                        Tl(8, n, t);
                        break;
                    case 23:
                    case 22:
                        if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
                            var r = n.memoizedState.cachePool.pool;
                            r != null && r.refCount++
                        }
                        break;
                    case 24:
                        La(n.memoizedState.cache)
                }
                if (r = n.child, r !== null) r.return = n, du = r;
                else
                    for (n = e; du !== null;) {
                        r = du;
                        var i = r.sibling,
                            a = r.return;
                        if (Su(r), r === n) {
                            du = null;
                            break
                        }
                        if (i !== null) {
                            i.return = a, du = i;
                            break
                        }
                        du = a
                    }
            }
        }
        var ed = {
                getCacheForType: function(e) {
                    var t = ka(Fa),
                        n = t.data.get(e);
                    return n === void 0 && (n = e(), t.data.set(e, n)), n
                },
                cacheSignal: function() {
                    return ka(Fa).controller.signal
                }
            },
            td = typeof WeakMap == `function` ? WeakMap : Map,
            W = 0,
            G = null,
            K = null,
            q = 0,
            J = 0,
            nd = null,
            rd = !1,
            id = !1,
            ad = !1,
            od = 0,
            Y = 0,
            sd = 0,
            cd = 0,
            ld = 0,
            ud = 0,
            dd = 0,
            fd = null,
            pd = null,
            md = !1,
            hd = 0,
            gd = 0,
            _d = 1 / 0,
            vd = null,
            yd = null,
            X = 0,
            bd = null,
            xd = null,
            Sd = 0,
            Cd = 0,
            wd = null,
            Td = null,
            Ed = null,
            Dd = null,
            Od = null,
            kd = 0,
            Ad = null;

        function jd() {
            return W & 2 && q !== 0 ? q & -q : E.T === null ? Et() : Pf()
        }

        function Md() {
            if (ud === 0) {
                if (!(q & 536870912) || I) {
                    var e = ut;
                    ut <<= 1, !(ut & 3932160) && (ut = 262144), ud = e
                } else ud = 536870912
            }
            return e = Fo.current, e !== null && (e.flags |= 32), ud
        }

        function Nd(e, t) {
            if (t != null) {
                var n = e.stateNode,
                    r = n.ref;
                r === null && (r = n.ref = Pp(Ci(e.memoizedProps, n))), Dd === null && (Dd = []), Dd.push(t.bind(null, r))
            }
        }

        function Pd(e, t, n) {
            (e === G && (J === 2 || J === 9) || e.cancelPendingCommit !== null) && (Vd(e, 0), Rd(e, q, ud, !1)), yt(e, n), W & 2 && e === G || (e === G && (!(W & 2) && (cd |= n), Y === 4 && Rd(e, q, ud, !1)), Ef(e))
        }

        function Fd(e, t, n) {
            if (W & 6) throw Error(i(327));
            var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || mt(e, t),
                a = r ? Yd(e, t) : qd(e, t, !0),
                o = r;
            do {
                if (a === 0) {
                    id && !r && Rd(e, t, 0, !1);
                    break
                }
                if (n = e.current.alternate, o && !Ld(n)) a = qd(e, t, !1), o = !1;
                else {
                    if (a === 2) {
                        if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
                        else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
                        if (s !== 0) {
                            t = s;
                            e: {
                                var c = e;a = fd;
                                var l = c.current.memoizedState.isDehydrated;
                                if (l && (Vd(c, s).flags |= 256), s = qd(c, s, !1), s !== 2 && s !== 6) {
                                    if (ad && !l) {
                                        c.errorRecoveryDisabledLanes |= o, cd |= o, a = 4;
                                        break e
                                    }
                                    o = pd, pd = a, o !== null && (pd === null ? pd = o : pd.push.apply(pd, o))
                                }
                                a = s
                            }
                            if (o = !1, a !== 2) continue
                        }
                    }
                    if (a === 1) {
                        Vd(e, 0), Rd(e, t, 0, !0);
                        break
                    }
                    e: {
                        switch (r = e, o = a, o) {
                            case 0:
                            case 1:
                                throw Error(i(345));
                            case 4:
                                if ((t & 4194048) !== t && (t & 62914560) !== t) break;
                            case 6:
                                Rd(r, t, ud, !rd);
                                break e;
                            case 2:
                                pd = null;
                                break;
                            case 3:
                            case 5:
                                break;
                            default:
                                throw Error(i(329))
                        }
                        if ((t & 62914560) === t && (a = hd + 300 - qe(), 10 < a)) {
                            if (Rd(r, t, ud, !rd), pt(r, 0, !0) !== 0) break e;
                            Sd = t, r.timeoutHandle = gp(Id.bind(null, r, n, pd, vd, md, t, ud, cd, dd, rd, o, `Throttled`, -0, 0), a);
                            break e
                        }
                        Id(r, n, pd, vd, md, t, ud, cd, dd, rd, o, null, -0, 0)
                    }
                    break
                }
            } while (1);
            Ef(e)
        }

        function Id(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
            e.timeoutHandle = -1;
            var m = t.subtreeFlags,
                h = (a & 335544064) === a;
            d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
                stylesheets: null,
                count: 0,
                imgCount: 0,
                imgBytes: 0,
                suspenseyImages: [],
                waitingForImages: !0,
                waitingForViewTransition: !1,
                unsuspend: Cn
            }, Ul = null, Ju(t, a, d), h && (m = d, h = e.containerInfo, h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition, h != null && (m.count++, m.waitingForViewTransition = !0, m = nh.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? hd - qe() : (a & 4194048) === a ? gd - qe() : 0, m = eh(d, m), m !== null) ? (Sd = a, e.cancelPendingCommit = m(nf.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), Rd(e, a, o, !l)) : nf(e, t, a, n, r, i, o, s, c, l, u, d)
        }

        function Ld(e) {
            for (var t = e;;) {
                var n = t.tag;
                if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue, n !== null && (n = n.stores, n !== null)))
                    for (var r = 0; r < n.length; r++) {
                        var i = n[r],
                            a = i.getSnapshot;
                        i = i.value;
                        try {
                            if (!Kr(a(), i)) return !1
                        } catch {
                            return !1
                        }
                    }
                if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
                else {
                    if (t === e) break;
                    for (; t.sibling === null;) {
                        if (t.return === null || t.return === e) return !0;
                        t = t.return
                    }
                    t.sibling.return = t.return, t = t.sibling
                }
            }
            return !0
        }

        function Rd(e, t, n, r) {
            t = ht(e, t), t &= ~ld, t &= ~cd, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
            for (var i = t; 0 < i;) {
                var a = 31 - at(i),
                    o = 1 << a;
                r[a] = -1, i &= ~o
            }
            n !== 0 && xt(e, n, t)
        }

        function zd() {
            return W & 6 ? !0 : (Df(0, !1), !1)
        }

        function Bd() {
            if (K !== null) {
                if (J === 0) var e = K.return;
                else e = K, xa = ba = null, cs(e), lo = null, uo = 0, e = K;
                for (; e !== null;) Cl(e.alternate, e), e = e.return;
                K = null
            }
        }

        function Vd(e, t) {
            var n = e.timeoutHandle;
            return n !== -1 && (e.timeoutHandle = -1, _p(n)), n = e.cancelPendingCommit, n !== null && (e.cancelPendingCommit = null, n()), Sd = 0, Bd(), G = e, K = n = Bi(e.current, null), q = t, J = 0, nd = null, rd = !1, id = mt(e, t), ad = !1, dd = ud = ld = cd = sd = Y = 0, pd = fd = null, md = !1, od = ht(e, t), Ai(), n
        }

        function Hd(e, t) {
            L = null, E.H = _c, t === $a || t === to ? (t = so(), J = 3) : t === eo ? (t = so(), J = 4) : J = t === Fc ? 8 : typeof t == `object` && t && typeof t.then == `function` ? 6 : 1, nd = t, K === null && (Y = 1, kc(e, P(t, e.current)))
        }

        function Ud() {
            var e = Fo.current;
            return e === null ? !0 : (q & 4194048) === q ? Io === null : (q & 62914560) === q || q & 536870912 ? e === Io : !1
        }

        function Wd() {
            var e = E.H;
            return E.H = _c, e === null ? _c : e
        }

        function Gd() {
            var e = E.A;
            return E.A = ed, e
        }

        function Kd() {
            Y = 4, rd || (q & 4194048) !== q && Fo.current !== null || (id = !0), !(sd & 0x7ffffff) && !(cd & 0x7ffffff) || G === null || Rd(G, q, ud, !1)
        }

        function qd(e, t, n) {
            var r = W;
            W |= 2;
            var i = Wd(),
                a = Gd();
            (G !== e || q !== t) && (vd = null, Vd(e, t)), t = !1;
            var o = Y;
            e: do try {
                    if (J !== 0 && K !== null) {
                        var s = K,
                            c = nd;
                        switch (J) {
                            case 8:
                                Bd(), o = 6;
                                break e;
                            case 3:
                            case 2:
                            case 9:
                            case 6:
                                Fo.current === null && (t = !0);
                                var l = J;
                                if (J = 0, nd = null, $d(e, s, c, l), n && id) {
                                    o = 0;
                                    break e
                                }
                                break;
                            default:
                                l = J, J = 0, nd = null, $d(e, s, c, l)
                        }
                    }
                    Jd(), o = Y;
                    break
                } catch (t) {
                    Hd(e, t)
                }
                while (1);
                return t && e.shellSuspendCounter++, xa = ba = null, W = r, E.H = i, E.A = a, K === null && (G = null, q = 0, Ai()), o
        }

        function Jd() {
            for (; K !== null;) Zd(K)
        }

        function Yd(e, t) {
            var n = W;
            W |= 2;
            var r = Wd(),
                a = Gd();
            G !== e || q !== t ? (vd = null, _d = qe() + 500, Vd(e, t)) : id = mt(e, t);
            e: do try {
                    if (J !== 0 && K !== null) {
                        t = K;
                        var o = nd;
                        t: switch (J) {
                            case 1:
                                J = 0, nd = null, $d(e, t, o, 1);
                                break;
                            case 2:
                            case 9:
                                if (ro(o)) {
                                    J = 0, nd = null, Qd(t);
                                    break
                                }
                                t = function() {
                                    J !== 2 && J !== 9 || G !== e || (J = 7), Ef(e)
                                }, o.then(t, t);
                                break e;
                            case 3:
                                J = 7;
                                break e;
                            case 4:
                                J = 5;
                                break e;
                            case 7:
                                ro(o) ? (J = 0, nd = null, Qd(t)) : (J = 0, nd = null, $d(e, t, o, 7));
                                break;
                            case 5:
                                var s = null;
                                switch (K.tag) {
                                    case 26:
                                        s = K.memoizedState;
                                    case 5:
                                    case 27:
                                        var c = K;
                                        if (s ? Ym(s) : c.stateNode.complete) {
                                            J = 0, nd = null;
                                            var l = c.sibling;
                                            if (l !== null) K = l;
                                            else {
                                                var u = c.return;
                                                u === null ? K = null : (K = u, ef(u))
                                            }
                                            break t
                                        }
                                }
                                J = 0, nd = null, $d(e, t, o, 5);
                                break;
                            case 6:
                                J = 0, nd = null, $d(e, t, o, 6);
                                break;
                            case 8:
                                Bd(), Y = 6;
                                break e;
                            default:
                                throw Error(i(462))
                        }
                    }
                    Xd();
                    break
                } catch (t) {
                    Hd(e, t)
                }
                while (1);
                return xa = ba = null, E.H = r, E.A = a, W = n, K === null ? (G = null, q = 0, Ai(), Y) : 0
        }

        function Xd() {
            for (; K !== null && !Ge();) Zd(K)
        }

        function Zd(e) {
            var t = hl(e.alternate, e, od);
            e.memoizedProps = e.pendingProps, t === null ? ef(e) : K = t
        }

        function Qd(e) {
            var t = e,
                n = t.alternate;
            switch (t.tag) {
                case 15:
                case 0:
                    t = Yc(n, t, t.pendingProps, t.type, void 0, q);
                    break;
                case 11:
                    t = Yc(n, t, t.pendingProps, t.type.render, t.ref, q);
                    break;
                case 5:
                    cs(t);
                    var r = t;
                    r === ca && (I ? (ma(r), r.tag === 5 && r.stateNode != null && (F = r.stateNode)) : (ma(r), I = !0));
                default:
                    Cl(n, t), t = K = Vi(t, od), t = hl(n, t, od)
            }
            e.memoizedProps = e.pendingProps, t === null ? ef(e) : K = t
        }

        function $d(e, t, n, r) {
            xa = ba = null, cs(t), lo = null, uo = 0;
            var i = t.return;
            try {
                if (Pc(e, i, t, n, q)) {
                    Y = 1, kc(e, P(n, e.current)), K = null;
                    return
                }
            } catch (t) {
                if (i !== null) throw K = i, t;
                Y = 1, kc(e, P(n, e.current)), K = null;
                return
            }
            t.flags & 32768 ? (I || r === 1 ? e = !0 : id || q & 536870912 ? e = !1 : (rd = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = Fo.current, r !== null && r.tag === 13 && (r.flags |= 16384))), tf(t, e)) : ef(t)
        }

        function ef(e) {
            var t = e;
            do {
                if (t.flags & 32768) {
                    tf(t, rd);
                    return
                }
                e = t.return;
                var n = xl(t.alternate, t, od);
                if (n !== null) {
                    K = n;
                    return
                }
                if (t = t.sibling, t !== null) {
                    K = t;
                    return
                }
                K = t = e
            } while (t !== null);
            Y === 0 && (Y = 5)
        }

        function tf(e, t) {
            do {
                var n = Sl(e.alternate, e);
                if (n !== null) {
                    n.flags &= 32767, K = n;
                    return
                }
                if (n = e.return, n !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling, e !== null)) {
                    K = e;
                    return
                }
                K = e = n
            } while (e !== null);
            Y = 6, K = null
        }

        function nf(e, t, n, r, a, o, s, c, l, u, d, f) {
            e.cancelPendingCommit = null;
            do df(); while (X !== 0);
            if (W & 6) throw Error(i(327));
            if (t !== null) {
                if (t === e.current) throw Error(i(177));
                e === G && (K = G = null, q = 0), xd = t, bd = e, Sd = n, wd = a, Td = r, rf(e, t, n, s, c, l, f)
            }
        }

        function rf(e, t, n, r, i, a, o) {
            var s = t.lanes | t.childLanes;
            if (Cd = s, s |= ki, bt(e, n, s, r, i, a), Dd = null, (n & 335544064) === n ? (Od = Ba(e), r = 10262) : (Od = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, yf(Ze, function() {
                    return ff(), null
                })) : (e.callbackNode = null, e.callbackPriority = 0), Hl = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
                r = E.T, E.T = null, i = D.p, D.p = 2, a = W, W |= 4;
                try {
                    gu(e, t, n)
                } finally {
                    W = a, D.p = i, E.T = r
                }
            }
            X = 1, Hl ? Ed = Mp(o, e.containerInfo, Od, sf, cf, of , lf, ff, af, null, null) : (sf(), cf(), lf())
        }

        function af(e) {
            X !== 0 && (0, bd.onRecoverableError)(e, {
                componentStack: null
            })
        }

        function of () {
            X === 3 && (X = 0, Iu(xd, bd), X = 4)
        }

        function sf() {
            if (X === 1) {
                X = 0;
                var e = bd,
                    t = xd,
                    n = Sd,
                    r = !!(t.flags & 13878);
                if (t.subtreeFlags & 13878 || r) {
                    r = E.T, E.T = null;
                    var i = D.p;
                    D.p = 2;
                    var a = W;
                    W |= 4;
                    try {
                        pu = mu = !1, Mu(t, e, n), n = cp;
                        var o = Qr(e.containerInfo),
                            s = n.focusedElem,
                            c = n.selectionRange;
                        if (o !== s && s && s.ownerDocument && Zr(s.ownerDocument.documentElement, s)) {
                            if (c !== null && $r(s)) {
                                var l = c.start,
                                    u = c.end;
                                if (u === void 0 && (u = l), `selectionStart` in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
                                else {
                                    var d = s.ownerDocument || document,
                                        f = d && d.defaultView || window;
                                    if (f.getSelection) {
                                        var p = f.getSelection(),
                                            m = s.textContent.length,
                                            h = Math.min(c.start, m),
                                            g = c.end === void 0 ? h : Math.min(c.end, m);
                                        !p.extend && h > g && (o = g, g = h, h = o);
                                        var _ = Xr(s, h),
                                            v = Xr(s, g);
                                        if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
                                            var y = d.createRange();
                                            y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y))
                                        }
                                    }
                                }
                            }
                            for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
                                element: p,
                                left: p.scrollLeft,
                                top: p.scrollTop
                            });
                            for (typeof s.focus == `function` && s.focus(), s = 0; s < d.length; s++) {
                                var b = d[s];
                                b.element.scrollLeft = b.left, b.element.scrollTop = b.top
                            }
                        }
                        gh = !!sp, cp = sp = null
                    } finally {
                        W = a, D.p = i, E.T = r
                    }
                }
                e.current = t, X = 2
            }
        }

        function cf() {
            if (X === 2) {
                X = 0;
                var e = bd,
                    t = xd,
                    n = !!(t.flags & 8772);
                if (t.subtreeFlags & 8772 || n) {
                    n = E.T, E.T = null;
                    var r = D.p;
                    D.p = 2;
                    var i = W;
                    W |= 4;
                    try {
                        vu(e, t.alternate, t)
                    } finally {
                        W = i, D.p = r, E.T = n
                    }
                }
                X = 3
            }
        }

        function lf() {
            if (X === 4 || X === 3) {
                X = 0;
                var e = Ed;
                Ed = null, Ke();
                var t = bd,
                    n = xd,
                    r = Sd,
                    i = Td,
                    a = (r & 335544064) === r ? 10262 : 10256;
                if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? X = 5 : (X = 0, xd = bd = null, uf(t, t.pendingLanes)), a = t.pendingLanes, a === 0 && (yd = null), Tt(r), n = n.stateNode, rt && typeof rt.onCommitFiberRoot == `function`) try {
                    rt.onCommitFiberRoot(nt, n, void 0, (n.current.flags & 128) == 128)
                } catch {}
                if (i !== null) {
                    n = E.T, a = D.p, D.p = 2, E.T = null;
                    try {
                        for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
                            var c = i[s];
                            o(c.value, {
                                componentStack: c.stack
                            })
                        }
                    } finally {
                        E.T = n, D.p = a
                    }
                }
                if (i = Dd, o = Od, Od = null, i !== null && (Dd = null, o === null && (o = []), e !== null))
                    for (c = 0; c < i.length; c++) n = (0, i[c])(o), n !== void 0 && e.finished.finally(n);
                Sd & 3 && df(), Ef(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === Ad ? kd++ : (kd = 0, Ad = t) : (kd = 0, Ad = null), Df(0, !1)
            }
        }

        function uf(e, t) {
            (e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache, t != null && (e.pooledCache = null, La(t)))
        }

        function df() {
            return Ed !== null && (Ed.skipTransition(), Ed = null), sf(), cf(), lf(), ff()
        }

        function ff() {
            if (X !== 5) return !1;
            var e = bd,
                t = Cd;
            Cd = 0;
            var n = Tt(Sd),
                r = E.T,
                a = D.p;
            try {
                D.p = 32 > n ? 32 : n, E.T = null, n = wd, wd = null;
                var o = bd,
                    s = Sd;
                if (X = 0, xd = bd = null, Sd = 0, W & 6) throw Error(i(331));
                var c = W;
                if (W |= 4, Zu(o.current), Uu(o, o.current, s, n), W = c, Df(0, !1), rt && typeof rt.onPostCommitFiberRoot == `function`) try {
                    rt.onPostCommitFiberRoot(nt, o)
                } catch {}
                return !0
            } finally {
                D.p = a, E.T = r, uf(e, t)
            }
        }

        function pf(e, t, n) {
            t = P(n, t), t = jc(e.stateNode, t, 2), e = So(e, t, 2), e !== null && (yt(e, 2), Ef(e))
        }

        function Z(e, t, n) {
            if (e.tag === 3) pf(e, e, n);
            else
                for (; t !== null;) {
                    if (t.tag === 3) {
                        pf(t, e, n);
                        break
                    }
                    if (t.tag === 1) {
                        var r = t.stateNode;
                        if (typeof t.type.getDerivedStateFromError == `function` || typeof r.componentDidCatch == `function` && (yd === null || !yd.has(r))) {
                            e = P(n, e), n = Mc(2), r = So(t, n, 2), r !== null && (Nc(n, r, t, e), yt(r, 2), Ef(r));
                            break
                        }
                    }
                    t = t.return
                }
        }

        function mf(e, t, n) {
            var r = e.pingCache;
            if (r === null) {
                r = e.pingCache = new td;
                var i = new Set;
                r.set(t, i)
            } else i = r.get(t), i === void 0 && (i = new Set, r.set(t, i));
            i.has(n) || (ad = !0, i.add(n), e = hf.bind(null, e, t, n), t.then(e, e))
        }

        function hf(e, t, n) {
            var r = e.pingCache;
            r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, G === e && (q & n) === n && (Y === 4 || Y === 3 && (q & 62914560) === q && 300 > qe() - hd ? W & 2 ? ld |= n : Vd(e, 0) : ld |= n, dd === q && (dd = 0)), Ef(e)
        }

        function gf(e, t) {
            t === 0 && (t = _t()), e = Ni(e, t), e !== null && (yt(e, t), Ef(e))
        }

        function _f(e) {
            var t = e.memoizedState,
                n = 0;
            t !== null && (n = t.retryLane), gf(e, n)
        }

        function vf(e, t) {
            var n = 0;
            switch (e.tag) {
                case 31:
                case 13:
                    var r = e.stateNode,
                        a = e.memoizedState;
                    a !== null && (n = a.retryLane);
                    break;
                case 19:
                    r = e.stateNode;
                    break;
                case 22:
                    r = e.stateNode._retryCache;
                    break;
                default:
                    throw Error(i(314))
            }
            r !== null && r.delete(t), gf(e, n)
        }

        function yf(e, t) {
            return Ue(e, t)
        }
        var bf = null,
            xf = null,
            Sf = !1,
            Cf = !1,
            wf = !1,
            Tf = 0;

        function Ef(e) {
            e !== xf && e.next === null && (xf === null ? bf = xf = e : xf = xf.next = e), Cf = !0, Sf || (Sf = !0, Nf())
        }

        function Df(e, t) {
            if (!wf && Cf) {
                wf = !0;
                do
                    for (var n = !1, r = bf; r !== null;) {
                        if (!t) {
                            if (e !== 0) {
                                var i = r.pendingLanes;
                                if (i === 0) var a = 0;
                                else {
                                    var o = r.suspendedLanes,
                                        s = r.pingedLanes;
                                    a = (1 << 31 - at(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0
                                }
                                a !== 0 && (n = !0, Mf(r, a))
                            } else a = q, a = pt(r, r === G ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1), !(a & 3) || mt(r, a) || (n = !0, Mf(r, a))
                        }
                        r = r.next
                    }
                while (n);
                wf = !1
            }
        }

        function Of() {
            kf()
        }

        function kf() {
            Cf = Sf = !1;
            var e = 0;
            Tf !== 0 && hp() && (e = Tf);
            for (var t = qe(), n = null, r = bf; r !== null;) {
                var i = r.next,
                    a = Af(r, t);
                a === 0 ? (r.next = null, n === null ? bf = i : n.next = i, i === null && (xf = n)) : (n = r, (e !== 0 || a & 3) && (Cf = !0)), r = i
            }
            X !== 0 && X !== 5 || Df(e, !1), Tf !== 0 && (Tf = 0)
        }

        function Af(e, t) {
            for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
                var o = 31 - at(a),
                    s = 1 << o,
                    c = i[o];
                c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = gt(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s
            }
            if (t = G, n = q, n = pt(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (J === 2 || J === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && We(r), e.callbackNode = null, e.callbackPriority = 0;
            if (!(n & 3) || mt(e, n)) {
                if (t = n & -n, t === e.callbackPriority) return t;
                switch (r !== null && We(r), Tt(n)) {
                    case 2:
                    case 8:
                        n = Xe;
                        break;
                    case 32:
                        n = Ze;
                        break;
                    case 268435456:
                        n = $e;
                        break;
                    default:
                        n = Ze
                }
                return r = jf.bind(null, e), n = Ue(n, r), e.callbackPriority = t, e.callbackNode = n, t
            }
            return r !== null && r !== null && We(r), e.callbackPriority = 2, e.callbackNode = null, 2
        }

        function jf(e, t) {
            if (X !== 0 && X !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
            var n = e.callbackNode;
            if (df() && e.callbackNode !== n) return null;
            var r = q;
            return r = pt(e, e === G ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r === 0 ? null : (Fd(e, r, t), Af(e, qe()), e.callbackNode != null && e.callbackNode === n ? jf.bind(null, e) : null)
        }

        function Mf(e, t) {
            if (df()) return null;
            Fd(e, t, !0)
        }

        function Nf() {
            bp(function() {
                W & 6 ? Ue(Ye, Of) : kf()
            })
        }

        function Pf() {
            if (Tf === 0) {
                var e = Ua;
                e === 0 && (e = lt, lt <<= 1, !(lt & 261888) && (lt = 256)), Tf = e
            }
            return Tf
        }

        function Ff(e) {
            return e == null || typeof e == `symbol` || typeof e == `boolean` ? null : typeof e == `function` ? e : Sn(e)
        }

        function If(e, t, n, r, i) {
            if (t === `submit` && n && n.stateNode === i) {
                var a = Ff((i[jt] || null).action),
                    o = r.submitter;
                o && (t = (t = o[jt] || null) ? Ff(t.formAction) : o.getAttribute(`formAction`), t !== null && (a = t, o = null));
                var s = new Wn(`action`, `action`, null, r, i);
                e.push({
                    event: s,
                    listeners: [{
                        instance: null,
                        listener: function() {
                            if (r.defaultPrevented) {
                                if (Tf !== 0) {
                                    var e = new FormData(i, o);
                                    rc(n, {
                                        pending: !0,
                                        data: e,
                                        method: i.method,
                                        action: a
                                    }, null, e)
                                }
                            } else typeof a == `function` && (s.preventDefault(), e = new FormData(i, o), rc(n, {
                                pending: !0,
                                data: e,
                                method: i.method,
                                action: a
                            }, a, e))
                        },
                        currentTarget: i
                    }]
                })
            }
        }
        for (var Lf = 0; Lf < bi.length; Lf++) {
            var Rf = bi[Lf];
            xi(Rf.toLowerCase(), `on` + (Rf[0].toUpperCase() + Rf.slice(1)))
        }
        xi(N, `onAnimationEnd`), xi(pi, `onAnimationIteration`), xi(mi, `onAnimationStart`), xi(`dblclick`, `onDoubleClick`), xi(`focusin`, `onFocus`), xi(`focusout`, `onBlur`), xi(hi, `onTransitionRun`), xi(gi, `onTransitionStart`), xi(_i, `onTransitionCancel`), xi(vi, `onTransitionEnd`), qt(`onMouseEnter`, [`mouseout`, `mouseover`]), qt(`onMouseLeave`, [`mouseout`, `mouseover`]), qt(`onPointerEnter`, [`pointerout`, `pointerover`]), qt(`onPointerLeave`, [`pointerout`, `pointerover`]), Kt(`onChange`, `change click focusin focusout input keydown keyup selectionchange`.split(` `)), Kt(`onSelect`, `focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange`.split(` `)), Kt(`onBeforeInput`, [`compositionend`, `keypress`, `textInput`, `paste`]), Kt(`onCompositionEnd`, `compositionend focusout keydown keypress keyup mousedown`.split(` `)), Kt(`onCompositionStart`, `compositionstart focusout keydown keypress keyup mousedown`.split(` `)), Kt(`onCompositionUpdate`, `compositionupdate focusout keydown keypress keyup mousedown`.split(` `));
        var zf = `abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(` `),
            Bf = new Set(`beforetoggle cancel close invalid load scroll scrollend toggle`.split(` `).concat(zf));

        function Vf(e, t) {
            t = !!(t & 4);
            for (var n = 0; n < e.length; n++) {
                var r = e[n],
                    i = r.event;
                r = r.listeners;
                e: {
                    var a = void 0;
                    if (t)
                        for (var o = r.length - 1; 0 <= o; o--) {
                            var s = r[o],
                                c = s.instance,
                                l = s.currentTarget;
                            if (s = s.listener, c !== a && i.isPropagationStopped()) break e;
                            a = s, i.currentTarget = l;
                            try {
                                a(i)
                            } catch (e) {
                                Ei(e)
                            }
                            i.currentTarget = null, a = c
                        } else
                            for (o = 0; o < r.length; o++) {
                                if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
                                a = s, i.currentTarget = l;
                                try {
                                    a(i)
                                } catch (e) {
                                    Ei(e)
                                }
                                i.currentTarget = null, a = c
                            }
                }
            }
        }

        function Q(e, t) {
            var n = t[Nt];
            n === void 0 && (n = t[Nt] = new Set);
            var r = e + `__bubble`;
            n.has(r) || (Gf(t, e, 2, !1), n.add(r))
        }

        function Hf(e, t, n) {
            var r = 0;
            t && (r |= 4), Gf(n, e, r, t)
        }
        var Uf = `_reactListening` + Math.random().toString(36).slice(2);

        function Wf(e) {
            if (!e[Uf]) {
                e[Uf] = !0, Wt.forEach(function(t) {
                    t !== `selectionchange` && (Bf.has(t) || Hf(t, !1, e), Hf(t, !0, e))
                });
                var t = e.nodeType === 9 ? e : e.ownerDocument;
                t === null || t[Uf] || (t[Uf] = !0, Hf(`selectionchange`, !1, t))
            }
        }

        function Gf(e, t, n, r) {
            switch (Ch(t)) {
                case 2:
                    var i = _h;
                    break;
                case 8:
                    i = vh;
                    break;
                default:
                    i = yh
            }
            n = i.bind(null, t, n, e), i = void 0, !Nn || t !== `touchstart` && t !== `touchmove` && t !== `wheel` || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
                capture: !0,
                passive: i
            }) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, {
                passive: i
            })
        }

        function Kf(e, t, n, r, i) {
            var a = r;
            if (!(t & 1) && !(t & 2) && r !== null) e: for (;;) {
                if (r === null) return;
                var s = r.tag;
                if (s === 3 || s === 4) {
                    var c = r.stateNode.containerInfo;
                    if (c === i) break;
                    if (s === 4)
                        for (s = r.return; s !== null;) {
                            var l = s.tag;
                            if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
                            s = s.return
                        }
                    for (; c !== null;) {
                        if (s = Rt(c), s === null) return;
                        if (l = s.tag, l === 5 || l === 6 || l === 26 || l === 27) {
                            r = a = s;
                            continue e
                        }
                        c = c.parentNode
                    }
                }
                r = r.return
            }
            An(function() {
                var r = a,
                    i = Tn(n),
                    s = [];
                e: {
                    var c = yi.get(e);
                    if (c !== void 0) {
                        var l = Wn,
                            u = e;
                        switch (e) {
                            case `keypress`:
                                if (zn(n) === 0) break e;
                            case `keydown`:
                            case `keyup`:
                                l = cr;
                                break;
                            case `focusin`:
                                u = `focus`, l = $n;
                                break;
                            case `focusout`:
                                u = `blur`, l = $n;
                                break;
                            case `beforeblur`:
                            case `afterblur`:
                                l = $n;
                                break;
                            case `click`:
                                if (n.button === 2) break e;
                            case `auxclick`:
                            case `dblclick`:
                            case `mousedown`:
                            case `mousemove`:
                            case `mouseup`:
                            case `mouseout`:
                            case `mouseover`:
                            case `contextmenu`:
                                l = Zn;
                                break;
                            case `drag`:
                            case `dragend`:
                            case `dragenter`:
                            case `dragexit`:
                            case `dragleave`:
                            case `dragover`:
                            case `dragstart`:
                            case `drop`:
                                l = Qn;
                                break;
                            case `touchcancel`:
                            case `touchend`:
                            case `touchmove`:
                            case `touchstart`:
                                l = dr;
                                break;
                            case N:
                            case pi:
                            case mi:
                                l = er;
                                break;
                            case vi:
                                l = fr;
                                break;
                            case `scroll`:
                            case `scrollend`:
                                l = Kn;
                                break;
                            case `wheel`:
                                l = pr;
                                break;
                            case `copy`:
                            case `cut`:
                            case `paste`:
                                l = tr;
                                break;
                            case `gotpointercapture`:
                            case `lostpointercapture`:
                            case `pointercancel`:
                            case `pointerdown`:
                            case `pointermove`:
                            case `pointerout`:
                            case `pointerover`:
                            case `pointerup`:
                                l = lr;
                                break;
                            case `submit`:
                                l = ur;
                                break;
                            case `toggle`:
                            case `beforetoggle`:
                                l = mr
                        }
                        var d = !!(t & 4),
                            f = !d && (e === `scroll` || e === `scrollend`),
                            p = d ? c === null ? null : c + `Capture` : c;
                        d = [];
                        for (var m = r, h; m !== null;) {
                            var g = m;
                            if (h = g.stateNode, g = g.tag, g !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = jn(m, p), g != null && d.push(qf(m, g, h))), f) break;
                            m = m.return
                        }
                        0 < d.length && (c = new l(c, u, null, n, i), s.push({
                            event: c,
                            listeners: d
                        }))
                    }
                }
                if (!(t & 7)) {
                    e: {
                        if (l = e === `mouseover` || e === `pointerover`, c = e === `mouseout` || e === `pointerout`, l && n !== wn && (u = n.relatedTarget || n.fromElement) && (Rt(u) || u[Mt])) break e;
                        (c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, l = l ? Rt(l) : null, l !== null && (f = o(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = Zn, g = `onMouseLeave`, p = `onMouseEnter`, m = `mouse`, (e === `pointerout` || e === `pointerover`) && (d = lr, g = `onPointerLeave`, p = `onPointerEnter`, m = `pointer`), f = c == null ? u : Bt(c), h = l == null ? u : Bt(l), u = new d(g, m + `leave`, c, n, i), u.target = f, u.relatedTarget = h, g = null, Rt(i) === r && (d = new d(p, m + `enter`, l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? S(c, l, Yf) : null, c !== null && Xf(s, u, c, d, !1), l !== null && f !== null && Xf(s, f, l, d, !0)))
                    }
                    e: {
                        if (c = r ? Bt(r) : window, l = c.nodeName && c.nodeName.toLowerCase(), l === `select` || l === `input` && c.type === `file`) var _ = Pr;
                        else if (Or(c)) {
                            if (Fr) _ = Wr;
                            else {
                                _ = Hr;
                                var v = Vr
                            }
                        } else l = c.nodeName,
                        !l || l.toLowerCase() !== `input` || c.type !== `checkbox` && c.type !== `radio` ? r && bn(r.elementType) && (_ = Pr) : _ = Ur;
                        if (_ &&= _(e, r)) {
                            kr(s, _, n, i);
                            break e
                        }
                        v && v(e, c, r)
                    }
                    switch (v = r ? Bt(r) : window, e) {
                        case `focusin`:
                            (Or(v) || v.contentEditable === `true`) && (ti = v, ri = r, ai = null);
                            break;
                        case `focusout`:
                            ai = ri = ti = null;
                            break;
                        case `mousedown`:
                            oi = !0;
                            break;
                        case `contextmenu`:
                        case `mouseup`:
                        case `dragend`:
                            oi = !1, si(s, n, i);
                            break;
                        case `selectionchange`:
                            if (ei) break;
                        case `keydown`:
                        case `keyup`:
                            si(s, n, i)
                    }
                    var y;
                    if (gr) e: {
                        switch (e) {
                            case `compositionstart`:
                                var b = `onCompositionStart`;
                                break e;
                            case `compositionend`:
                                b = `onCompositionEnd`;
                                break e;
                            case `compositionupdate`:
                                b = `onCompositionUpdate`;
                                break e
                        }
                        b = void 0
                    }
                    else wr ? Sr(e, n) && (b = `onCompositionEnd`) : e === `keydown` && n.keyCode === 229 && (b = `onCompositionStart`);b && (yr && n.locale !== `ko` && (wr || b !== `onCompositionStart` ? b === `onCompositionEnd` && wr && (y = Rn()) : (Fn = i, In = `value` in Fn ? Fn.value : Fn.textContent, wr = !0)), v = Jf(r, b), 0 < v.length && (b = new nr(b, e, null, n, i), s.push({
                        event: b,
                        listeners: v
                    }), y ? b.data = y : (y = Cr(n), y !== null && (b.data = y)))),
                    (y = vr ? Tr(e, n) : Er(e, n)) && (b = Jf(r, `onBeforeInput`), 0 < b.length && (v = new nr(`onBeforeInput`, `beforeinput`, null, n, i), s.push({
                        event: v,
                        listeners: b
                    }), v.data = y)),
                    If(s, e, r, n, i)
                }
                Vf(s, t)
            })
        }

        function qf(e, t, n) {
            return {
                instance: e,
                listener: t,
                currentTarget: n
            }
        }

        function Jf(e, t) {
            for (var n = t + `Capture`, r = []; e !== null;) {
                var i = e,
                    a = i.stateNode;
                if (i = i.tag, i !== 5 && i !== 26 && i !== 27 || a === null || (i = jn(e, n), i != null && r.unshift(qf(e, i, a)), i = jn(e, t), i != null && r.push(qf(e, i, a))), e.tag === 3) return r;
                e = e.return
            }
            return []
        }

        function Yf(e) {
            if (e === null) return null;
            do e = e.return; while (e && e.tag !== 5 && e.tag !== 27);
            return e || null
        }

        function Xf(e, t, n, r, i) {
            for (var a = t._reactName, o = []; n !== null && n !== r;) {
                var s = n,
                    c = s.alternate,
                    l = s.stateNode;
                if (s = s.tag, c !== null && c === r) break;
                s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = jn(n, a), l != null && o.unshift(qf(n, l, c))) : i || (l = jn(n, a), l != null && o.push(qf(n, l, c)))), n = n.return
            }
            o.length !== 0 && e.push({
                event: t,
                listeners: o
            })
        }
        var Zf = /\r\n?/g,
            Qf = /\u0000|\uFFFD/g;

        function $f(e) {
            return (typeof e == `string` ? e : `` + e).replace(Zf, `
`).replace(Qf, ``)
        }

        function ep(e, t) {
            return t = $f(t), $f(e) === t
        }

        function $(e, t, n, r, a, o) {
            switch (n) {
                case `children`:
                    if (typeof r == `string`) t === `body` || t === `textarea` && r === `` || gn(e, r);
                    else if (typeof r == `number` || typeof r == `bigint`) t !== `body` && gn(e, `` + r);
                    else return;
                    break;
                case `className`:
                    en(e, `class`, r);
                    break;
                case `tabIndex`:
                    en(e, `tabindex`, r);
                    break;
                case `dir`:
                case `role`:
                case `viewBox`:
                case `width`:
                case `height`:
                    en(e, n, r);
                    break;
                case `style`:
                    yn(e, r, o);
                    return;
                case `data`:
                    if (t !== `object`) {
                        en(e, `data`, r);
                        break
                    }
                case `src`:
                case `href`:
                    if (r === `` && (t !== `a` || n !== `href`) || r == null || typeof r == `function` || typeof r == `symbol` || typeof r == `boolean`) {
                        e.removeAttribute(n);
                        break
                    }
                    r = Sn(r), e.setAttribute(n, r);
                    break;
                case `action`:
                case `formAction`:
                    if (typeof r == `function`) {
                        e.setAttribute(n, `javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')`);
                        break
                    }
                    if (typeof o == `function` && (n === `formAction` ? (t !== `input` && $(e, t, `name`, a.name, a, null), $(e, t, `formEncType`, a.formEncType, a, null), $(e, t, `formMethod`, a.formMethod, a, null), $(e, t, `formTarget`, a.formTarget, a, null)) : ($(e, t, `encType`, a.encType, a, null), $(e, t, `method`, a.method, a, null), $(e, t, `target`, a.target, a, null))), r == null || typeof r == `symbol` || typeof r == `boolean`) {
                        e.removeAttribute(n);
                        break
                    }
                    r = Sn(r), e.setAttribute(n, r);
                    break;
                case `onClick`:
                    r != null && (e.onclick = Cn);
                    return;
                case `onScroll`:
                    r != null && Q(`scroll`, e);
                    return;
                case `onScrollEnd`:
                    r != null && Q(`scrollend`, e);
                    return;
                case `dangerouslySetInnerHTML`:
                    if (r != null) {
                        if (typeof r != `object` || !(`__html` in r)) throw Error(i(61));
                        if (n = r.__html, n != null) {
                            if (a.children != null) throw Error(i(60));
                            o ?.__html !== n && (e.innerHTML = n)
                        }
                    }
                    break;
                case `multiple`:
                    e.multiple = r && typeof r != `function` && typeof r != `symbol`;
                    break;
                case `muted`:
                    e.muted = r && typeof r != `function` && typeof r != `symbol`;
                    break;
                case `suppressContentEditableWarning`:
                case `suppressHydrationWarning`:
                case `defaultValue`:
                case `defaultChecked`:
                case `innerHTML`:
                case `ref`:
                case `autoFocus`:
                    break;
                case `xlinkHref`:
                    if (r == null || typeof r == `function` || typeof r == `boolean` || typeof r == `symbol`) {
                        e.removeAttribute(`xlink:href`);
                        break
                    }
                    n = Sn(r), e.setAttributeNS(`http://www.w3.org/1999/xlink`, `xlink:href`, n);
                    break;
                case `contentEditable`:
                case `spellCheck`:
                case `draggable`:
                case `value`:
                case `autoReverse`:
                case `externalResourcesRequired`:
                case `focusable`:
                case `preserveAlpha`:
                    r != null && typeof r != `function` && typeof r != `symbol` ? e.setAttribute(n, r) : e.removeAttribute(n);
                    break;
                case `inert`:
                case `allowFullScreen`:
                case `async`:
                case `autoPlay`:
                case `controls`:
                case `credentialless`:
                case `default`:
                case `defer`:
                case `disabled`:
                case `disablePictureInPicture`:
                case `disableRemotePlayback`:
                case `formNoValidate`:
                case `hidden`:
                case `loop`:
                case `noModule`:
                case `noValidate`:
                case `open`:
                case `playsInline`:
                case `readOnly`:
                case `required`:
                case `reversed`:
                case `scoped`:
                case `seamless`:
                case `itemScope`:
                    r && typeof r != `function` && typeof r != `symbol` ? e.setAttribute(n, ``) : e.removeAttribute(n);
                    break;
                case `capture`:
                case `download`:
                    !0 === r ? e.setAttribute(n, ``) : !1 !== r && r != null && typeof r != `function` && typeof r != `symbol` ? e.setAttribute(n, r) : e.removeAttribute(n);
                    break;
                case `cols`:
                case `rows`:
                case `size`:
                case `span`:
                    r != null && typeof r != `function` && typeof r != `symbol` && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
                    break;
                case `rowSpan`:
                case `start`:
                    r == null || typeof r == `function` || typeof r == `symbol` || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
                    break;
                case `popover`:
                    Q(`beforetoggle`, e), Q(`toggle`, e), $t(e, `popover`, r);
                    break;
                case `xlinkActuate`:
                    tn(e, `http://www.w3.org/1999/xlink`, `xlink:actuate`, r);
                    break;
                case `xlinkArcrole`:
                    tn(e, `http://www.w3.org/1999/xlink`, `xlink:arcrole`, r);
                    break;
                case `xlinkRole`:
                    tn(e, `http://www.w3.org/1999/xlink`, `xlink:role`, r);
                    break;
                case `xlinkShow`:
                    tn(e, `http://www.w3.org/1999/xlink`, `xlink:show`, r);
                    break;
                case `xlinkTitle`:
                    tn(e, `http://www.w3.org/1999/xlink`, `xlink:title`, r);
                    break;
                case `xlinkType`:
                    tn(e, `http://www.w3.org/1999/xlink`, `xlink:type`, r);
                    break;
                case `xmlBase`:
                    tn(e, `http://www.w3.org/XML/1998/namespace`, `xml:base`, r);
                    break;
                case `xmlLang`:
                    tn(e, `http://www.w3.org/XML/1998/namespace`, `xml:lang`, r);
                    break;
                case `xmlSpace`:
                    tn(e, `http://www.w3.org/XML/1998/namespace`, `xml:space`, r);
                    break;
                case `is`:
                    $t(e, `is`, r);
                    break;
                case `innerText`:
                case `textContent`:
                    return;
                default:
                    if (!(2 < n.length) || n[0] !== `o` && n[0] !== `O` || n[1] !== `n` && n[1] !== `N`) n = xn.get(n) || n, $t(e, n, r);
                    else return
            }
            j = !0
        }

        function tp(e, t, n, r, a, o) {
            switch (n) {
                case `style`:
                    yn(e, r, o);
                    return;
                case `dangerouslySetInnerHTML`:
                    if (r != null) {
                        if (typeof r != `object` || !(`__html` in r)) throw Error(i(61));
                        if (n = r.__html, n != null) {
                            if (a.children != null) throw Error(i(60));
                            o ?.__html !== n && (e.innerHTML = n)
                        }
                    }
                    break;
                case `children`:
                    if (typeof r == `string`) gn(e, r);
                    else if (typeof r == `number` || typeof r == `bigint`) gn(e, `` + r);
                    else return;
                    break;
                case `onScroll`:
                    r != null && Q(`scroll`, e);
                    return;
                case `onScrollEnd`:
                    r != null && Q(`scrollend`, e);
                    return;
                case `onClick`:
                    r != null && (e.onclick = Cn);
                    return;
                case `suppressContentEditableWarning`:
                case `suppressHydrationWarning`:
                case `innerHTML`:
                case `ref`:
                case `innerText`:
                case `textContent`:
                    return;
                default:
                    if (!Gt.hasOwnProperty(n)) e: {
                        if (n[0] === `o` && n[1] === `n` && (a = n.endsWith(`Capture`), o = n.slice(2, a ? n.length - 7 : void 0), t = e[jt] || null, t = t == null ? null : t[n], typeof t == `function` && e.removeEventListener(o, t, a), typeof r == `function`)) {
                            typeof t != `function` && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
                            break e
                        }
                        j = !0,
                        n in e ? e[n] = r : !0 === r ? e.setAttribute(n, ``) : $t(e, n, r)
                    }
                    return
            }
            j = !0
        }

        function np(e, t, n) {
            switch (t) {
                case `div`:
                case `span`:
                case `svg`:
                case `path`:
                case `a`:
                case `g`:
                case `p`:
                case `li`:
                    break;
                case `img`:
                    Q(`error`, e), Q(`load`, e);
                    var r = !1,
                        a = !1,
                        o;
                    for (o in n)
                        if (n.hasOwnProperty(o)) {
                            var s = n[o];
                            if (s != null) switch (o) {
                                case `src`:
                                    r = !0;
                                    break;
                                case `srcSet`:
                                    a = !0;
                                    break;
                                case `children`:
                                case `dangerouslySetInnerHTML`:
                                    throw Error(i(137, t));
                                default:
                                    $(e, t, o, s, n, null)
                            }
                        }
                    a && $(e, t, `srcSet`, n.srcSet, n, null), r && $(e, t, `src`, n.src, n, null);
                    return;
                case `input`:
                    Q(`invalid`, e);
                    var c = o = s = a = null,
                        l = null,
                        u = null;
                    for (r in n)
                        if (n.hasOwnProperty(r)) {
                            var d = n[r];
                            if (d != null) switch (r) {
                                case `name`:
                                    a = d;
                                    break;
                                case `type`:
                                    s = d;
                                    break;
                                case `checked`:
                                    l = d;
                                    break;
                                case `defaultChecked`:
                                    u = d;
                                    break;
                                case `value`:
                                    o = d;
                                    break;
                                case `defaultValue`:
                                    c = d;
                                    break;
                                case `children`:
                                case `dangerouslySetInnerHTML`:
                                    if (d != null) throw Error(i(137, t));
                                    break;
                                default:
                                    $(e, t, r, d, n, null)
                            }
                        }
                    dn(e, o, c, l, u, s, a, !1);
                    return;
                case `select`:
                    for (a in Q(`invalid`, e), r = s = o = null, n)
                        if (n.hasOwnProperty(a) && (c = n[a], c != null)) switch (a) {
                            case `value`:
                                o = c;
                                break;
                            case `defaultValue`:
                                s = c;
                                break;
                            case `multiple`:
                                r = c;
                            default:
                                $(e, t, a, c, n, null)
                        }
                    t = o, n = s, e.multiple = !!r, t == null ? n != null && pn(e, !!r, n, !0) : pn(e, !!r, t, !1);
                    return;
                case `textarea`:
                    for (s in Q(`invalid`, e), o = a = r = null, n)
                        if (n.hasOwnProperty(s) && (c = n[s], c != null)) switch (s) {
                            case `value`:
                                r = c;
                                break;
                            case `defaultValue`:
                                a = c;
                                break;
                            case `children`:
                                o = c;
                                break;
                            case `dangerouslySetInnerHTML`:
                                if (c != null) throw Error(i(91));
                                break;
                            default:
                                $(e, t, s, c, n, null)
                        }
                    hn(e, r, a, o);
                    return;
                case `option`:
                    for (l in n) n.hasOwnProperty(l) && (r = n[l], r != null) && (l === `selected` ? e.selected = r && typeof r != `function` && typeof r != `symbol` : $(e, t, l, r, n, null));
                    return;
                case `dialog`:
                    Q(`beforetoggle`, e), Q(`toggle`, e), Q(`cancel`, e), Q(`close`, e);
                    break;
                case `iframe`:
                case `object`:
                    Q(`load`, e);
                    break;
                case `video`:
                case `audio`:
                    for (r = 0; r < zf.length; r++) Q(zf[r], e);
                    break;
                case `image`:
                    Q(`error`, e), Q(`load`, e);
                    break;
                case `details`:
                    Q(`toggle`, e);
                    break;
                case `embed`:
                case `source`:
                case `link`:
                    Q(`error`, e), Q(`load`, e);
                case `area`:
                case `base`:
                case `br`:
                case `col`:
                case `hr`:
                case `keygen`:
                case `meta`:
                case `param`:
                case `track`:
                case `wbr`:
                case `menuitem`:
                    for (u in n)
                        if (n.hasOwnProperty(u) && (r = n[u], r != null)) switch (u) {
                            case `children`:
                            case `dangerouslySetInnerHTML`:
                                throw Error(i(137, t));
                            default:
                                $(e, t, u, r, n, null)
                        }
                    return;
                default:
                    if (bn(t)) {
                        for (d in n) n.hasOwnProperty(d) && (r = n[d], r !== void 0 && tp(e, t, d, r, n, void 0));
                        return
                    }
            }
            for (c in n) n.hasOwnProperty(c) && (r = n[c], r != null && $(e, t, c, r, n, null))
        }
        var rp = {};

        function ip(e, t, n, r) {
            switch (t) {
                case `div`:
                case `span`:
                case `svg`:
                case `path`:
                case `a`:
                case `g`:
                case `p`:
                case `li`:
                    break;
                case `input`:
                    var a = null,
                        o = null,
                        s = null,
                        c = null,
                        l = null,
                        u = null,
                        d = null;
                    for (m in n) {
                        var f = n[m];
                        if (n.hasOwnProperty(m) && f != null) switch (m) {
                            case `checked`:
                            case `value`:
                                break;
                            case `defaultValue`:
                                l = f;
                            default:
                                r.hasOwnProperty(m) || $(e, t, m, null, r, f)
                        }
                    }
                    for (var p in r) {
                        var m = r[p];
                        if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
                            case `type`:
                                m !== f && (j = !0), o = m;
                                break;
                            case `name`:
                                m !== f && (j = !0), a = m;
                                break;
                            case `checked`:
                                m !== f && (j = !0), u = m;
                                break;
                            case `defaultChecked`:
                                m !== f && (j = !0), d = m;
                                break;
                            case `value`:
                                m !== f && (j = !0), s = m;
                                break;
                            case `defaultValue`:
                                m !== f && (j = !0), c = m;
                                break;
                            case `children`:
                            case `dangerouslySetInnerHTML`:
                                if (m != null) throw Error(i(137, t));
                                break;
                            default:
                                m !== f && $(e, t, p, m, r, f)
                        }
                    }
                    un(e, s, c, l, u, d, o, a);
                    return;
                case `select`:
                    for (o in m = s = c = p = null, n)
                        if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
                            case `value`:
                                break;
                            case `multiple`:
                                m = l;
                            default:
                                r.hasOwnProperty(o) || $(e, t, o, null, r, l)
                        }
                    for (a in r)
                        if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
                            case `value`:
                                o !== l && (j = !0), p = o;
                                break;
                            case `defaultValue`:
                                o !== l && (j = !0), c = o;
                                break;
                            case `multiple`:
                                o !== l && (j = !0), s = o;
                            default:
                                o !== l && $(e, t, a, o, r, l)
                        }
                    t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? pn(e, !!n, n ? [] : ``, !1) : pn(e, !!n, t, !0)) : pn(e, !!n, p, !1);
                    return;
                case `textarea`:
                    for (c in m = p = null, n)
                        if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
                            case `value`:
                            case `children`:
                                break;
                            default:
                                $(e, t, c, null, r, a)
                        }
                    for (s in r)
                        if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
                            case `value`:
                                a !== o && (j = !0), p = a;
                                break;
                            case `defaultValue`:
                                a !== o && (j = !0), m = a;
                                break;
                            case `children`:
                                break;
                            case `dangerouslySetInnerHTML`:
                                if (a != null) throw Error(i(91));
                                break;
                            default:
                                a !== o && $(e, t, s, a, r, o)
                        }
                    mn(e, p, m);
                    return;
                case `option`:
                    for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === `selected` ? e.selected = !1 : $(e, t, h, null, r, p));
                    for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === `selected` ? (p !== m && (j = !0), e.selected = p && typeof p != `function` && typeof p != `symbol`) : $(e, t, l, p, r, m));
                    return;
                case `img`:
                case `link`:
                case `area`:
                case `base`:
                case `br`:
                case `col`:
                case `embed`:
                case `hr`:
                case `keygen`:
                case `meta`:
                case `param`:
                case `source`:
                case `track`:
                case `wbr`:
                case `menuitem`:
                    for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && $(e, t, g, null, r, p);
                    for (u in r)
                        if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
                            case `children`:
                            case `dangerouslySetInnerHTML`:
                                if (p != null) throw Error(i(137, t));
                                break;
                            default:
                                $(e, t, u, p, r, m)
                        }
                    return;
                default:
                    if (bn(t)) {
                        for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && tp(e, t, _, void 0, r, p);
                        for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || tp(e, t, d, p, r, m);
                        return
                    }
            }
            for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && $(e, t, v, null, r, p);
            for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || $(e, t, f, p, r, m)
        }

        function ap(e) {
            switch (e) {
                case `css`:
                case `script`:
                case `font`:
                case `img`:
                case `image`:
                case `input`:
                case `link`:
                    return !0;
                default:
                    return !1
            }
        }

        function op() {
            if (typeof performance.getEntriesByType == `function`) {
                for (var e = 0, t = 0, n = performance.getEntriesByType(`resource`), r = 0; r < n.length; r++) {
                    var i = n[r],
                        a = i.transferSize,
                        o = i.initiatorType,
                        s = i.duration;
                    if (a && s && ap(o)) {
                        for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
                            var c = n[r],
                                l = c.startTime;
                            if (l > s) break;
                            var u = c.transferSize,
                                d = c.initiatorType;
                            u && ap(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)))
                        }
                        if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break
                    }
                }
                if (0 < e) return t / e / 1e6
            }
            return navigator.connection && (e = navigator.connection.downlink, typeof e == `number`) ? e : 5
        }
        var sp = null,
            cp = null;

        function lp(e) {
            return e.nodeType === 9 ? e : e.ownerDocument
        }

        function up(e) {
            switch (e) {
                case `http://www.w3.org/2000/svg`:
                    return 1;
                case `http://www.w3.org/1998/Math/MathML`:
                    return 2;
                default:
                    return 0
            }
        }

        function dp(e, t) {
            if (e === 0) switch (t) {
                case `svg`:
                    return 1;
                case `math`:
                    return 2;
                default:
                    return 0
            }
            return e === 1 && t === `foreignObject` ? 0 : e
        }

        function fp(e, t, n, r) {
            return n = lp(n).createElement(e), n[At] = r, n[jt] = t, np(n, e, t), Ht(n), n
        }

        function pp(e, t) {
            return e === `textarea` || e === `noscript` || typeof t.children == `string` || typeof t.children == `number` || typeof t.children == `bigint` || typeof t.dangerouslySetInnerHTML == `object` && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null
        }
        var mp = null;

        function hp() {
            var e = window.event;
            return e && e.type === `popstate` ? e !== mp && (mp = e, !0) : (mp = null, !1)
        }
        var gp = typeof setTimeout == `function` ? setTimeout : void 0,
            _p = typeof clearTimeout == `function` ? clearTimeout : void 0,
            vp = typeof Promise == `function` ? Promise : void 0,
            yp = typeof requestAnimationFrame == `function` ? requestAnimationFrame : gp,
            bp = typeof queueMicrotask == `function` ? queueMicrotask : vp === void 0 ? gp : function(e) {
                return vp.resolve(null).then(e).catch(xp)
            };

        function xp(e) {
            setTimeout(function() {
                throw e
            })
        }

        function Sp(e) {
            return e === `head`
        }

        function Cp(e, t) {
            var n = t,
                r = 0;
            do {
                var i = n.nextSibling;
                if (e.removeChild(n), i && i.nodeType === 8) {
                    if (n = i.data, n === `/$` || n === `/&`) {
                        if (r === 0) {
                            e.removeChild(i), Hh(t);
                            return
                        }
                        r--
                    } else if (n === `$` || n === `$?` || n === `$~` || n === `$!` || n === `&`) r++;
                    else if (n === `html`) _m(e.ownerDocument.documentElement);
                    else if (n === `head`) {
                        n = e.ownerDocument.head, _m(n);
                        for (var a = n.firstChild; a;) {
                            var o = a.nextSibling,
                                s = a.nodeName;
                            a[Ft] || s === `SCRIPT` || s === `STYLE` || s === `LINK` && a.rel.toLowerCase() === `stylesheet` || n.removeChild(a), a = o
                        }
                    } else n === `body` && _m(e.ownerDocument.body)
                }
                n = i
            } while (n);
            Hh(t)
        }

        function wp(e, t) {
            var n = e;
            e = 0;
            do {
                var r = n.nextSibling;
                if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = `none`) : (n.style.display = n._stashedDisplay || ``, n.getAttribute(`style`) === `` && n.removeAttribute(`style`)) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = ``) : n.nodeValue = n._stashedText || ``), r && r.nodeType === 8) {
                    if (n = r.data, n === `/$`) {
                        if (e === 0) break;
                        e--
                    } else n !== `$` && n !== `$?` && n !== `$~` && n !== `$!` || e++
                }
                n = r
            } while (n)
        }

        function Tp(e, t, n) {
            if (t = CSS.escape(t) === t ? t : `r-` + btoa(t).replace(/=/g, ``), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), n = getComputedStyle(e), n.display === `inline`) {
                if (t = e.getClientRects(), t.length === 1) var r = 1;
                else
                    for (var i = r = 0; i < t.length; i++) {
                        var a = t[i];
                        0 < a.width && 0 < a.height && r++
                    }
                r === 1 && (e = e.style, e.display = t.length === 1 ? `inline-block` : `block`, e.marginTop = `-` + n.paddingTop, e.marginBottom = `-` + n.paddingBottom)
            }
        }

        function Ep(e, t) {
            e = e.style, t = t.style;
            var n = t == null ? null : t.hasOwnProperty(`viewTransitionName`) ? t.viewTransitionName : t.hasOwnProperty(`view-transition-name`) ? t[`view-transition-name`] : null;
            e.viewTransitionName = n == null || typeof n == `boolean` ? `` : (`` + n).trim(), n = t == null ? null : t.hasOwnProperty(`viewTransitionClass`) ? t.viewTransitionClass : t.hasOwnProperty(`view-transition-class`) ? t[`view-transition-class`] : null, e.viewTransitionClass = n == null || typeof n == `boolean` ? `` : (`` + n).trim(), e.display === `inline-block` && (t == null ? e.display = e.margin = `` : (n = t.display, e.display = n == null || typeof n == `boolean` ? `` : n, n = t.margin, n == null ? (n = t.hasOwnProperty(`marginTop`) ? t.marginTop : t[`margin-top`], e.marginTop = n == null || typeof n == `boolean` ? `` : n, t = t.hasOwnProperty(`marginBottom`) ? t.marginBottom : t[`margin-bottom`], e.marginBottom = t == null || typeof t == `boolean` ? `` : t) : e.margin = n))
        }

        function Dp(e, t, n) {
            return n = n.ownerDocument.defaultView, {
                rect: e,
                abs: t.position === `absolute` || t.position === `fixed`,
                clip: t.clipPath !== `none` || t.overflow !== `visible` || t.filter !== `none` || t.mask !== `none` || t.mask !== `none` || t.borderRadius !== `0px`,
                view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
            }
        }

        function Op(e) {
            return Dp(e.getBoundingClientRect(), getComputedStyle(e), e)
        }

        function kp(e) {
            var t = e.getBoundingClientRect();
            t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
            var n = getComputedStyle(e);
            return Dp(t, n, e)
        }

        function Ap(e) {
            return e.documentElement.clientHeight
        }

        function jp(e) {
            this.addEventListener(`load`, e), this.addEventListener(`error`, e)
        }

        function Mp(e, t, n, r, i, a, o, s, c) {
            var l = t.nodeType === 9 ? t : t.ownerDocument;
            try {
                var u = l.startViewTransition({
                    update: function() {
                        var t = l.defaultView,
                            n = t.navigation && t.navigation.transition,
                            o = l.fonts.status;
                        r();
                        var s = [];
                        if (o === `loaded` && (Ap(l), l.fonts.status === `loading` && s.push(l.fonts.ready)), o = s.length, e !== null)
                            for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
                                var f = c[d];
                                if (!f.complete) {
                                    var p = f.getBoundingClientRect();
                                    if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
                                        if (u += Xm(f), u > $m) {
                                            s.length = o;
                                            break
                                        }
                                        f = new Promise(jp.bind(f)), s.push(f)
                                    }
                                }
                            }
                        if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
                            return setTimeout(e, 500)
                        })]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
                        if (i(), n) return n.finished.then(a, a);
                        a()
                    },
                    types: n
                });
                l.__reactViewTransition = u;
                var d = [];
                return u.ready.then(function() {
                    for (var e = l.documentElement.getAnimations({
                            subtree: !0
                        }), t = 0; t < e.length; t++) {
                        var n = e[t],
                            r = n.effect,
                            i = r.pseudoElement;
                        if (i != null && i.startsWith(`::view-transition`)) {
                            d.push(n), n = r.getKeyframes();
                            for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
                                var u = n[c],
                                    f = u.width;
                                if (i === void 0) i = f;
                                else if (i !== f) {
                                    s = !1;
                                    break
                                }
                                if (f = u.height, a === void 0) a = f;
                                else if (a !== f) {
                                    s = !1;
                                    break
                                }
                                delete u.width, delete u.height, u.transform === `none` && delete u.transform
                            }
                            s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), s = getComputedStyle(r.target, r.pseudoElement), s.width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n))
                        }
                    }
                    o()
                }, function(e) {
                    l.__reactViewTransition === u && (l.__reactViewTransition = null);
                    try {
                        if (typeof e == `object` && e) switch (e.name) {
                            case `InvalidStateError`:
                                (e.message === `View transition was skipped because document visibility state is hidden.` || e.message === `Skipping view transition because document visibility state has become hidden.` || e.message === `Skipping view transition because viewport size changed.` || e.message === `Transition was aborted because of invalid state`) && (e = null)
                        }
                        e !== null && c(e)
                    } finally {
                        r(), i(), o()
                    }
                }), u.finished.finally(function() {
                    for (var e = 0; e < d.length; e++) d[e].cancel();
                    l.__reactViewTransition === u && (l.__reactViewTransition = null), s()
                }), u
            } catch {
                return r(), i(), o(), null
            }
        }

        function Np(e, t) {
            this._scope = document.documentElement, this._selector = `::view-transition-` + e + `(` + t + `)`
        }
        Np.prototype.animate = function(e, t) {
            return t = typeof t == `number` ? {
                duration: t
            } : C({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t)
        }, Np.prototype.getAnimations = function() {
            for (var e = this._scope, t = this._selector, n = e.getAnimations({
                    subtree: !0
                }), r = [], i = 0; i < n.length; i++) {
                var a = n[i].effect;
                a !== null && a.target === e && a.pseudoElement === t && r.push(n[i])
            }
            return r
        }, Np.prototype.getComputedStyle = function() {
            return getComputedStyle(this._scope, this._selector)
        };

        function Pp(e) {
            return {
                name: e,
                group: new Np(`group`, e),
                imagePair: new Np(`image-pair`, e),
                old: new Np(`old`, e),
                new: new Np(`new`, e)
            }
        }

        function Fp(e) {
            this._fragmentFiber = e, this._observers = this._eventListeners = null
        }
        Fp.prototype.addEventListener = function(e, t, n) {
            var r = null,
                i = null;
            if (!(n != null && typeof n != `boolean` && (r = n.signal || null, r !== null && r.aborted))) {
                this._eventListeners === null && (this._eventListeners = []);
                var a = this._eventListeners;
                if (Bp(a, e, t, n) === -1) {
                    var o = this,
                        s = t;
                    n != null && typeof n != `boolean` && !0 === n.once && (s = function(r) {
                        o.removeEventListener(e, t, n), typeof t == `function` ? t.call(this, r) : t.handleEvent(r)
                    }), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener(`abort`, i, {
                        once: !0
                    }), i = r.removeEventListener.bind(r, `abort`, i)), r = Rp(n), a.push({
                        type: e,
                        listener: t,
                        optionsOrUseCapture: n,
                        attachedListener: s,
                        cleanup: i
                    }), f(this._fragmentFiber.child, !1, Ip, e, s, r)
                }
                this._eventListeners = a
            }
        };

        function Ip(e, t, n, r) {
            return _(e).addEventListener(t, n, r), !1
        }
        Fp.prototype.removeEventListener = function(e, t, n) {
            var r = this._eventListeners;
            if (r !== null && (t = Bp(r, e, t, n), t !== -1)) {
                var i = r[t];
                n = i.attachedListener;
                var a = i.cleanup;
                i = Rp(i.optionsOrUseCapture), f(this._fragmentFiber.child, !1, Lp, e, n, i), r.splice(t, 1), a !== null && a()
            }
        };

        function Lp(e, t, n, r) {
            return _(e).removeEventListener(t, n, r), !1
        }

        function Rp(e) {
            return e != null && typeof e != `boolean` && (!0 === e.once || e.signal instanceof AbortSignal) ? {
                capture: e.capture,
                passive: e.passive
            } : e
        }

        function zp(e) {
            return e == null ? `c=0` : typeof e == `boolean` ? `c=` + (e ? `1` : `0`) : `c=` + (e.capture ? `1` : `0`)
        }

        function Bp(e, t, n, r) {
            if (e.length === 0) return -1;
            r = zp(r);
            for (var i = 0; i < e.length; i++) {
                var a = e[i];
                if (a.type === t && a.listener === n && zp(a.optionsOrUseCapture) === r) return i
            }
            return -1
        }
        Fp.prototype.dispatchEvent = function(e) {
            var t = p(this._fragmentFiber);
            if (t === null) return !0;
            t = _(t);
            var n = this._eventListeners;
            if (n !== null && 0 < n.length || !e.bubbles) {
                var r = t.nodeType === 9 ? t.createComment(``) : document.createTextNode(``);
                if (n)
                    for (var i = 0; i < n.length; i++) {
                        var a = n[i];
                        r.addEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture))
                    }
                if (t.appendChild(r), e = r.dispatchEvent(e), n)
                    for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, Rp(a.optionsOrUseCapture));
                return t.removeChild(r), e
            }
            return t.dispatchEvent(e)
        }, Fp.prototype.focus = function(e) {
            f(this._fragmentFiber.child, !0, Vp, e, void 0, void 0)
        };

        function Vp(e, t) {
            return e.tag !== 6 && (e = _(e), pm(e, t))
        }
        Fp.prototype.focusLast = function(e) {
            var t = [];
            f(this._fragmentFiber.child, !0, Hp, t, void 0, void 0);
            for (var n = t.length - 1; 0 <= n && !Vp(t[n], e); n--);
        };

        function Hp(e, t) {
            return t.push(e), !1
        }
        Fp.prototype.blur = function() {
            var e = p(this._fragmentFiber);
            e !== null && (e = _(e), e = lp(e).activeElement, e !== null && f(this._fragmentFiber.child, !1, Up, e, void 0, void 0))
        };

        function Up(e, t) {
            return e.tag !== 6 && (e = _(e), e === t || e.contains(t) ? (t.blur(), !0) : !1)
        }
        Fp.prototype.observeUsing = function(e) {
            this._observers === null && (this._observers = new Set), this._observers.add(e), f(this._fragmentFiber.child, !1, Wp, e, void 0, void 0)
        };

        function Wp(e, t) {
            return e.tag === 6 || (e = _(e), t.observe(e)), !1
        }
        Fp.prototype.unobserveUsing = function(e) {
            var t = this._observers;
            if (t !== null && t.has(e)) {
                t.delete(e), f(this._fragmentFiber.child, !1, Gp, e, void 0, void 0);
                for (var n = t = 0; n < Kp.length; n++) {
                    var r = Kp[n];
                    r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Kp[t++] = r
                }
                Kp.length = t
            }
        };

        function Gp(e, t) {
            return e.tag === 6 || (e = _(e), t.unobserve(e)), !1
        }
        var Kp = [],
            qp = !1;

        function Jp(e, t, n) {
            Kp.push({
                fragmentInstance: e,
                observer: t,
                instance: n
            }), qp || (qp = !0, mm(function() {
                qp = !1;
                var e = Kp;
                Kp = [];
                for (var t = 0; t < e.length; t++) {
                    var n = e[t];
                    n.observer.unobserve(n.instance)
                }
            }))
        }
        Fp.prototype.getClientRects = function() {
            var e = [];
            return f(this._fragmentFiber.child, !1, Yp, e, void 0, void 0), e
        };

        function Yp(e, t) {
            if (e.tag === 6) {
                e = e.stateNode;
                var n = e.ownerDocument.createRange();
                n.selectNodeContents(e), t.push.apply(t, n.getClientRects())
            } else e = _(e), t.push.apply(t, e.getClientRects());
            return !1
        }
        Fp.prototype.getRootNode = function(e) {
            var t = p(this._fragmentFiber);
            return t === null ? this : _(t).getRootNode(e)
        }, Fp.prototype.compareDocumentPosition = function(e) {
            var t = p(this._fragmentFiber);
            if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
            var n = [];
            f(this._fragmentFiber.child, !1, Hp, n, void 0, void 0);
            var r = _(t);
            if (n.length === 0) {
                if (n = r, m(this._fragmentFiber)) {
                    e: {
                        for (t = this._fragmentFiber.return; t !== null;) {
                            if (t.tag === 4) {
                                t = t.stateNode.containerInfo;
                                break e
                            }
                            if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
                            t = t.return
                        }
                        t = null
                    }
                    t != null && (n = t)
                }
                t = this._fragmentFiber;
                var i = r = n.compareDocumentPosition(e);
                return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && (n = h(t)[1], n === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = _(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
            }
            t = _(n[0]), i = _(n[n.length - 1]);
            var a = m(this._fragmentFiber) ? t.parentElement : r;
            if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
            r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
            var o = t.compareDocumentPosition(e),
                s = i.compareDocumentPosition(e),
                c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
            return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o, t & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || Xp(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
        };

        function Xp(e, t, n, r, i) {
            var a = Rt(i);
            if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
                if (n = !!a) e: {
                    for (; a !== null;) {
                        if (a.tag === 7 && (a === t || a.alternate === t)) {
                            n = !0;
                            break e
                        }
                        a = a.return
                    }
                    n = !1
                }
                return n
            }
            if (e & Node.DOCUMENT_POSITION_CONTAINS) {
                if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
                e: {
                    for (a = t, t = p(t); a !== null;) {
                        if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
                            a = !0;
                            break e
                        }
                        a = a.return
                    }
                    a = !1
                }
                return a
            }
            return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && (t = S(n, a, x), t === null ? t = !1 : (f(t, !0, b, a, n), a = v, v = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && (t = S(r, a, x), t === null ? t = !1 : (f(t, !0, ee, a, r), a = v, y = v = null, t = a !== null)), t) : !1
        }

        function Zp(e, t) {
            var n = e.ownerDocument.createRange();
            n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight)
        }
        Fp.prototype.scrollIntoView = function(e) {
            if (typeof e == `object`) throw Error(i(566));
            var t = [];
            f(this._fragmentFiber.child, !1, Hp, t, void 0, void 0);
            var n = !1 !== e;
            if (t.length === 0) {
                var r = h(this._fragmentFiber);
                if (r = n ? r[1] || r[0] || p(this._fragmentFiber) : r[0] || r[1], r === null) return;
                if (r.tag === 6) {
                    e = _(r), Zp(e, n);
                    return
                }
                if (r = _(r), r.nodeType !== 9) {
                    if (r.nodeType === 11) {
                        n = `host` in r ? r.host : null, n !== null && n.scrollIntoView(e);
                        return
                    }
                    r.scrollIntoView(e)
                }
            }
            for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
                var a = t[r];
                a.tag === 6 ? (a = _(a), Zp(a, n)) : _(a).scrollIntoView(e), r += n ? -1 : 1
            }
        };

        function Qp(e, t) {
            return e = _(e), $p(e, t), !1
        }

        function $p(e, t) {
            e.reactFragments ??= new Set, e.reactFragments.add(t)
        }

        function em(e, t) {
            var n = t._eventListeners;
            if (n !== null)
                for (var r = 0; r < n.length; r++) {
                    var i = n[r];
                    e.addEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture))
                }
            e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
                for (var r = 0, i = 0; i < Kp.length; i++) {
                    var a = Kp[i];
                    (a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (Kp[r++] = a)
                }
                Kp.length = r, n.observe(e)
            }), $p(e, t))
        }

        function tm(e, t) {
            var n = t._eventListeners;
            if (n !== null)
                for (var r = 0; r < n.length; r++) {
                    var i = n[r];
                    e.removeEventListener(i.type, i.attachedListener, Rp(i.optionsOrUseCapture))
                }
            e.nodeType !== 3 && (n = t._observers, n !== null && n.forEach(function(n) {
                typeof n.rootMargin == `string` ? Jp(t, n, e) : n.unobserve(e)
            }), e.reactFragments != null && e.reactFragments.delete(t))
        }

        function nm(e) {
            var t = e.firstChild;
            for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
                var n = t;
                switch (t = t.nextSibling, n.nodeName) {
                    case `HTML`:
                    case `HEAD`:
                    case `BODY`:
                        nm(n), Lt(n);
                        continue;
                    case `SCRIPT`:
                    case `STYLE`:
                        continue;
                    case `LINK`:
                        if (n.rel.toLowerCase() === `stylesheet`) continue
                }
                e.removeChild(n)
            }
        }

        function rm(e, t, n, r) {
            for (; e.nodeType === 1;) {
                var i = n;
                if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
                    if (!r && (e.nodeName !== `INPUT` || e.type !== `hidden`)) break
                } else if (!r) {
                    if (t === `input` && e.type === `hidden`) {
                        var a = i.name == null ? null : `` + i.name;
                        if (i.type === `hidden` && e.getAttribute(`name`) === a) return e
                    } else return e
                } else if (!e[Ft]) switch (t) {
                    case `meta`:
                        if (!e.hasAttribute(`itemprop`)) break;
                        return e;
                    case `link`:
                        if (a = e.getAttribute(`rel`), a === `stylesheet` && e.hasAttribute(`data-precedence`) || a !== i.rel || e.getAttribute(`href`) !== (i.href == null || i.href === `` ? null : i.href) || e.getAttribute(`crossorigin`) !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute(`title`) !== (i.title == null ? null : i.title)) break;
                        return e;
                    case `style`:
                        if (e.hasAttribute(`data-precedence`)) break;
                        return e;
                    case `script`:
                        if (a = e.getAttribute(`src`), (a !== (i.src == null ? null : i.src) || e.getAttribute(`type`) !== (i.type == null ? null : i.type) || e.getAttribute(`crossorigin`) !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute(`async`) && !e.hasAttribute(`itemprop`)) break;
                        return e;
                    default:
                        return e
                }
                if (e = lm(e.nextSibling), e === null) break
            }
            return null
        }

        function im(e, t, n) {
            if (t === ``) return null;
            for (; e.nodeType !== 3;)
                if ((e.nodeType !== 1 || e.nodeName !== `INPUT` || e.type !== `hidden`) && !n || (e = lm(e.nextSibling), e === null)) return null;
            return e
        }

        function am(e, t) {
            for (; e.nodeType !== 8;)
                if ((e.nodeType !== 1 || e.nodeName !== `INPUT` || e.type !== `hidden`) && !t || (e = lm(e.nextSibling), e === null)) return null;
            return e
        }

        function om(e) {
            return e.data === `$?` || e.data === `$~`
        }

        function sm(e) {
            return e.data === `$!` || e.data === `$?` && e.ownerDocument.readyState !== `loading`
        }

        function cm(e, t) {
            var n = e.ownerDocument;
            if (e.data === `$~`) e._reactRetry = t;
            else if (e.data !== `$?` || n.readyState !== `loading`) t();
            else {
                var r = function() {
                    t(), n.removeEventListener(`DOMContentLoaded`, r)
                };
                n.addEventListener(`DOMContentLoaded`, r), e._reactRetry = r
            }
        }

        function lm(e) {
            for (; e != null; e = e.nextSibling) {
                var t = e.nodeType;
                if (t === 1 || t === 3) break;
                if (t === 8) {
                    if (t = e.data, t === `$` || t === `$!` || t === `$?` || t === `$~` || t === `&` || t === `F!` || t === `F`) break;
                    if (t === `/$` || t === `/&`) return null
                }
            }
            return e
        }
        var um = null;

        function dm(e) {
            e = e.nextSibling;
            for (var t = 0; e;) {
                if (e.nodeType === 8) {
                    var n = e.data;
                    if (n === `/$` || n === `/&`) {
                        if (t === 0) return lm(e.nextSibling);
                        t--
                    } else n !== `$` && n !== `$!` && n !== `$?` && n !== `$~` && n !== `&` || t++
                }
                e = e.nextSibling
            }
            return null
        }

        function fm(e) {
            e = e.previousSibling;
            for (var t = 0; e;) {
                if (e.nodeType === 8) {
                    var n = e.data;
                    if (n === `$` || n === `$!` || n === `$?` || n === `$~` || n === `&`) {
                        if (t === 0) return e;
                        t--
                    } else n !== `/$` && n !== `/&` || t++
                }
                e = e.previousSibling
            }
            return null
        }

        function pm(e, t) {
            function n() {
                r = !0
            }
            if (e.ownerDocument.activeElement === e) return !0;
            var r = !1;
            try {
                e.ownerDocument.addEventListener(`focus`, n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t)
            } finally {
                e.ownerDocument.removeEventListener(`focus`, n, !0)
            }
            return r
        }

        function mm(e) {
            yp(function() {
                yp(function(t) {
                    return e(t)
                })
            })
        }

        function hm(e, t, n) {
            switch (t = lp(n), e) {
                case `html`:
                    if (e = t.documentElement, !e) throw Error(i(452));
                    return e;
                case `head`:
                    if (e = t.head, !e) throw Error(i(453));
                    return e;
                case `body`:
                    if (e = t.body, !e) throw Error(i(454));
                    return e;
                default:
                    throw Error(i(451))
            }
        }

        function gm(e, t, n) {
            for (var r in n) {
                var i = n[r];
                n.hasOwnProperty(r) && i != null && $(e, t, r, null, rp, i)
            }
            n.dangerouslySetInnerHTML != null && (e.textContent = ``), e.onclick === Cn && (e.onclick = null), Lt(e)
        }

        function _m(e) {
            for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
            Lt(e)
        }
        var vm = new Map,
            ym = new Set;

        function bm(e) {
            if (typeof e.getRootNode == `function`) {
                var t = e.getRootNode();
                if (t.nodeType === 9 || t.nodeType === 11) return t
            }
            return e.nodeType === 9 ? e : e.ownerDocument
        }
        var xm = D.d;
        D.d = {
            f: Sm,
            r: Cm,
            D: Em,
            C: Dm,
            L: Om,
            m: km,
            X: jm,
            S: Am,
            M: Mm
        };

        function Sm() {
            var e = xm.f(),
                t = zd();
            return e || t
        }

        function Cm(e) {
            var t = zt(e);
            t !== null && t.tag === 5 && t.type === `form` ? ac(t) : xm.r(e)
        }
        var wm = typeof document > `u` ? null : document;

        function Tm(e, t, n) {
            var r = wm;
            if (r && typeof t == `string` && t) {
                var i = ln(t);
                i = `link[rel="` + e + `"][href="` + i + `"]`, typeof n == `string` && (i += `[crossorigin="` + n + `"]`), ym.has(i) || (ym.add(i), e = {
                    rel: e,
                    crossOrigin: n,
                    href: t
                }, r.querySelector(i) === null && (t = r.createElement(`link`), np(t, `link`, e), Ht(t), r.head.appendChild(t)))
            }
        }

        function Em(e) {
            xm.D(e), Tm(`dns-prefetch`, e, null)
        }

        function Dm(e, t) {
            xm.C(e, t), Tm(`preconnect`, e, t)
        }

        function Om(e, t, n) {
            xm.L(e, t, n);
            var r = wm;
            if (r && e && t) {
                var i = `link[rel="preload"][as="` + ln(t) + `"]`;
                t === `image` && n && n.imageSrcSet ? (i += `[imagesrcset="` + ln(n.imageSrcSet) + `"]`, typeof n.imageSizes == `string` && (i += `[imagesizes="` + ln(n.imageSizes) + `"]`)) : i += `[href="` + ln(e) + `"]`;
                var a = i;
                switch (t) {
                    case `style`:
                        a = Pm(e);
                        break;
                    case `script`:
                        a = Rm(e)
                }
                if (!(vm.has(a) || (e = C({
                        rel: `preload`,
                        href: t === `image` && n && n.imageSrcSet ? void 0 : e,
                        as: t
                    }, n), vm.set(a, e), r.querySelector(i) !== null || t === `style` && r.querySelector(Fm(a)) || t === `script` && r.querySelector(zm(a))))) {
                    var o = r.createElement(`link`);
                    np(o, `link`, e), t === `style` && (o[It] = !0, o.onload = o.onerror = function() {
                        Ut(o)
                    }), Ht(o), r.head.appendChild(o)
                }
            }
        }

        function km(e, t) {
            xm.m(e, t);
            var n = wm;
            if (n && e) {
                var r = t && typeof t.as == `string` ? t.as : `script`,
                    i = `link[rel="modulepreload"][as="` + ln(r) + `"][href="` + ln(e) + `"]`,
                    a = i;
                switch (r) {
                    case `audioworklet`:
                    case `paintworklet`:
                    case `serviceworker`:
                    case `sharedworker`:
                    case `worker`:
                    case `script`:
                        a = Rm(e)
                }
                if (!vm.has(a) && (e = C({
                        rel: `modulepreload`,
                        href: e
                    }, t), vm.set(a, e), n.querySelector(i) === null)) {
                    switch (r) {
                        case `audioworklet`:
                        case `paintworklet`:
                        case `serviceworker`:
                        case `sharedworker`:
                        case `worker`:
                        case `script`:
                            if (n.querySelector(zm(a))) return
                    }
                    r = n.createElement(`link`), np(r, `link`, e), Ht(r), n.head.appendChild(r)
                }
            }
        }

        function Am(e, t, n) {
            xm.S(e, t, n);
            var r = wm;
            if (r && e) {
                var i = Vt(r).hoistableStyles,
                    a = Pm(e);
                t ||= `default`;
                var o = i.get(a);
                if (!o) {
                    var s = {
                        loading: 0,
                        preload: null
                    };
                    if (o = r.querySelector(Fm(a))) s.loading = 5;
                    else {
                        e = C({
                            rel: `stylesheet`,
                            href: e,
                            "data-precedence": t
                        }, n), (n = vm.get(a)) && Hm(e, n);
                        var c = o = r.createElement(`link`);
                        Ht(c), np(c, `link`, e), c._p = new Promise(function(e, t) {
                            c.onload = e, c.onerror = t
                        }), c.addEventListener(`load`, function() {
                            s.loading |= 1
                        }), c.addEventListener(`error`, function() {
                            s.loading |= 2
                        }), s.loading |= 4, Vm(o, t, r)
                    }
                    o = {
                        type: `stylesheet`,
                        instance: o,
                        count: 1,
                        state: s
                    }, i.set(a, o)
                }
            }
        }

        function jm(e, t) {
            xm.X(e, t);
            var n = wm;
            if (n && e) {
                var r = Vt(n).hoistableScripts,
                    i = Rm(e),
                    a = r.get(i);
                a || (a = n.querySelector(zm(i)), a || (e = C({
                    src: e,
                    async: !0
                }, t), (t = vm.get(i)) && Um(e, t), a = n.createElement(`script`), Ht(a), np(a, `link`, e), n.head.appendChild(a)), a = {
                    type: `script`,
                    instance: a,
                    count: 1,
                    state: null
                }, r.set(i, a))
            }
        }

        function Mm(e, t) {
            xm.M(e, t);
            var n = wm;
            if (n && e) {
                var r = Vt(n).hoistableScripts,
                    i = Rm(e),
                    a = r.get(i);
                a || (a = n.querySelector(zm(i)), a || (e = C({
                    src: e,
                    async: !0,
                    type: `module`
                }, t), (t = vm.get(i)) && Um(e, t), a = n.createElement(`script`), Ht(a), np(a, `link`, e), n.head.appendChild(a)), a = {
                    type: `script`,
                    instance: a,
                    count: 1,
                    state: null
                }, r.set(i, a))
            }
        }

        function Nm(e, t, n, r) {
            var a = (a = ke.current) ? bm(a) : null;
            if (!a) throw Error(i(446));
            switch (e) {
                case `meta`:
                case `title`:
                    return null;
                case `style`:
                    return typeof n.precedence == `string` && typeof n.href == `string` ? (n = Pm(n.href), t = Vt(a).hoistableStyles, r = t.get(n), r || (r = {
                        type: `style`,
                        instance: null,
                        count: 0,
                        state: null
                    }, t.set(n, r)), r) : {
                        type: `void`,
                        instance: null,
                        count: 0,
                        state: null
                    };
                case `link`:
                    if (n.rel === `stylesheet` && typeof n.href == `string` && typeof n.precedence == `string`) {
                        e = Pm(n.href);
                        var o = Vt(a).hoistableStyles,
                            s = o.get(e);
                        if (s || (a = a.ownerDocument || a, s = {
                                type: `stylesheet`,
                                instance: null,
                                count: 0,
                                state: {
                                    loading: 0,
                                    preload: null
                                }
                            }, o.set(e, s), (o = a.querySelector(Fm(e))) ? o._p || (s.instance = o, s.state.loading = 5) : (o = vm.get(e), o || (o = {
                                rel: `preload`,
                                as: `style`,
                                href: n.href,
                                crossOrigin: n.crossOrigin,
                                integrity: n.integrity,
                                media: n.media,
                                hrefLang: n.hrefLang,
                                referrerPolicy: n.referrerPolicy
                            }, vm.set(e, o)), Lm(a, e, o, s.state))), t && r === null) throw Error(i(528, ``));
                        return s
                    }
                    if (t && r !== null) throw Error(i(529, ``));
                    return null;
                case `script`:
                    return t = n.async, n = n.src, typeof n == `string` && t && typeof t != `function` && typeof t != `symbol` ? (n = Rm(n), t = Vt(a).hoistableScripts, r = t.get(n), r || (r = {
                        type: `script`,
                        instance: null,
                        count: 0,
                        state: null
                    }, t.set(n, r)), r) : {
                        type: `void`,
                        instance: null,
                        count: 0,
                        state: null
                    };
                default:
                    throw Error(i(444, e))
            }
        }

        function Pm(e) {
            return `href="` + ln(e) + `"`
        }

        function Fm(e) {
            return `link[rel="stylesheet"][` + e + `]`
        }

        function Im(e) {
            return C({}, e, {
                "data-precedence": e.precedence,
                precedence: null
            })
        }

        function Lm(e, t, n, r) {
            if (t = e.querySelector(`link[rel="preload"][as="style"][` + t + `]`)) {
                if (!0 !== t[It]) {
                    r.loading = 1;
                    return
                }
            } else t = e.createElement(`link`), t[It] = !0, t.onload = t.onerror = Ut.bind(null, t), np(t, `link`, n), Ht(t), e.head.appendChild(t);
            r.preload = t, t.addEventListener(`load`, function() {
                return r.loading |= 1
            }), t.addEventListener(`error`, function() {
                return r.loading |= 2
            })
        }

        function Rm(e) {
            return `[src="` + ln(e) + `"]`
        }

        function zm(e) {
            return `script[async]` + e
        }

        function Bm(e, t, n) {
            if (t.count++, t.instance === null) switch (t.type) {
                case `style`:
                    var r = e.querySelector(`style[data-href~="` + ln(n.href) + `"]`);
                    if (r) return t.instance = r, Ht(r), r;
                    var a = C({}, n, {
                        "data-href": n.href,
                        "data-precedence": n.precedence,
                        href: null,
                        precedence: null
                    });
                    return r = (e.ownerDocument || e).createElement(`style`), Ht(r), np(r, `style`, a), Vm(r, n.precedence, e), t.instance = r;
                case `stylesheet`:
                    a = Pm(n.href);
                    var o = e.querySelector(Fm(a));
                    if (o) return t.state.loading |= 4, t.instance = o, Ht(o), o;
                    r = Im(n), (a = vm.get(a)) && Hm(r, a), o = (e.ownerDocument || e).createElement(`link`), Ht(o);
                    var s = o;
                    return s._p = new Promise(function(e, t) {
                        s.onload = e, s.onerror = t
                    }), np(o, `link`, r), t.state.loading |= 4, Vm(o, n.precedence, e), t.instance = o;
                case `script`:
                    return o = Rm(n.src), (a = e.querySelector(zm(o))) ? (t.instance = a, Ht(a), a) : (r = n, (a = vm.get(o)) && (r = C({}, n), Um(r, a)), e = e.ownerDocument || e, a = e.createElement(`script`), Ht(a), np(a, `link`, r), e.head.appendChild(a), t.instance = a);
                case `void`:
                    return null;
                default:
                    throw Error(i(443, t.type))
            } else t.type === `stylesheet` && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, Vm(r, n.precedence, e));
            return t.instance
        }

        function Vm(e, t, n) {
            for (var r = n.querySelectorAll(`link[rel="stylesheet"][data-precedence],style[data-precedence]`), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
                var s = r[o];
                if (s.dataset.precedence === t) a = s;
                else if (a !== i) break
            }
            a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n, t.insertBefore(e, t.firstChild))
        }

        function Hm(e, t) {
            e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title
        }

        function Um(e, t) {
            e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity
        }
        var Wm = null;

        function Gm(e, t, n) {
            if (Wm === null) {
                var r = new Map,
                    i = Wm = new Map;
                i.set(n, r)
            } else i = Wm, r = i.get(n), r || (r = new Map, i.set(n, r));
            if (r.has(e)) return r;
            for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
                var a = n[i];
                if (!(a[Ft] || a[At] || e === `link` && a.getAttribute(`rel`) === `stylesheet`) && a.namespaceURI !== `http://www.w3.org/2000/svg`) {
                    var o = a.getAttribute(t) || ``;
                    o = e + o;
                    var s = r.get(o);
                    s ? s.push(a) : r.set(o, [a])
                }
            }
            return r
        }

        function Km(e, t, n) {
            e = e.ownerDocument || e, e.head.insertBefore(n, t === `title` ? e.querySelector(`head > title`) : null)
        }

        function qm(e, t, n) {
            if (n === 1 || t.itemProp != null) return !1;
            switch (e) {
                case `meta`:
                case `title`:
                    return !0;
                case `style`:
                    if (typeof t.precedence != `string` || typeof t.href != `string` || t.href === ``) break;
                    return !0;
                case `link`:
                    if (typeof t.rel != `string` || typeof t.href != `string` || t.href === `` || t.onLoad || t.onError) break;
                    return t.rel !== `stylesheet` || (e = t.disabled, typeof t.precedence == `string` && e == null);
                case `script`:
                    if (t.async && typeof t.async != `function` && typeof t.async != `symbol` && !t.onLoad && !t.onError && t.src && typeof t.src == `string`) return !0
            }
            return !1
        }

        function Jm(e, t) {
            return e === `img` && t.src != null && t.src !== `` && t.onLoad == null && t.loading !== `lazy`
        }

        function Ym(e) {
            return !(e.type === `stylesheet` && !(e.state.loading & 3))
        }

        function Xm(e) {
            return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == `number` ? devicePixelRatio : 1) * .25
        }

        function Zm(e, t) {
            typeof t.decode == `function` && (e.imgCount++, t.complete || (e.imgBytes += Xm(t), e.suspenseyImages.push(t)), e = rh.bind(e), t.decode().then(e, e))
        }

        function Qm(e, t, n, r) {
            if (n.type === `stylesheet` && (typeof r.media != `string` || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
                if (n.instance === null) {
                    var i = Pm(r.href),
                        a = t.querySelector(Fm(i));
                    if (a) {
                        t = a._p, typeof t == `object` && t && typeof t.then == `function` && (e.count++, e = nh.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, Ht(a);
                        return
                    }
                    a = t.ownerDocument || t, r = Im(r), (i = vm.get(i)) && Hm(r, i), a = a.createElement(`link`), Ht(a);
                    var o = a;
                    o._p = new Promise(function(e, t) {
                        o.onload = e, o.onerror = t
                    }), np(a, `link`, r), n.instance = a
                }
                e.stylesheets === null && (e.stylesheets = new Map), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = nh.bind(e), t.addEventListener(`load`, n), t.addEventListener(`error`, n))
            }
        }
        var $m = 0;

        function eh(e, t) {
            return e.stylesheets && e.count === 0 && ah(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
                var r = setTimeout(function() {
                    if (e.stylesheets && ah(e, e.stylesheets), e.unsuspend) {
                        var t = e.unsuspend;
                        e.unsuspend = null, t()
                    }
                }, 6e4 + t);
                0 < e.imgBytes && $m === 0 && ($m = 62500 * op());
                var i = setTimeout(function() {
                    if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && ah(e, e.stylesheets), e.unsuspend)) {
                        var t = e.unsuspend;
                        e.unsuspend = null, t()
                    }
                }, (e.imgBytes > $m ? 50 : 800) + t);
                return e.unsuspend = n,
                    function() {
                        e.unsuspend = null, clearTimeout(r), clearTimeout(i)
                    }
            } : null
        }

        function th(e) {
            if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
                if (e.stylesheets) ah(e, e.stylesheets);
                else if (e.unsuspend) {
                    var t = e.unsuspend;
                    e.unsuspend = null, t()
                }
            }
        }

        function nh() {
            this.count--, th(this)
        }

        function rh() {
            this.imgCount--, th(this)
        }
        var ih = null;

        function ah(e, t) {
            e.stylesheets = null, e.unsuspend !== null && (e.count++, ih = new Map, t.forEach(oh, e), ih = null, nh.call(e))
        }

        function oh(e, t) {
            if (!(t.state.loading & 4)) {
                var n = ih.get(e);
                if (n) var r = n.get(null);
                else {
                    n = new Map, ih.set(e, n);
                    for (var i = e.querySelectorAll(`link[data-precedence],style[data-precedence]`), a = 0; a < i.length; a++) {
                        var o = i[a];
                        (o.nodeName === `LINK` || o.getAttribute(`media`) !== `not all`) && (n.set(o.dataset.precedence, o), r = o)
                    }
                    r && n.set(null, r)
                }
                i = t.instance, o = i.getAttribute(`data-precedence`), a = n.get(o) || r, a === r && n.set(null, i), n.set(o, i), this.count++, r = nh.bind(this), i.addEventListener(`load`, r), i.addEventListener(`error`, r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e, e.insertBefore(i, e.firstChild)), t.state.loading |= 4
            }
        }
        var sh = {
            $$typeof: oe,
            Provider: null,
            Consumer: null,
            _currentValue: Se,
            _currentValue2: Se,
            _threadCount: 0
        };

        function ch(e, t, n, r, i, a, o, s, c) {
            this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = vt(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = vt(0), this.hiddenUpdates = vt(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = new Map
        }

        function lh(e, t, n, r, i, a, o, s, c, l, u, d) {
            return e = new ch(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Ri(3, null, null, t), e.current = a, a.stateNode = e, t = Ia(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
                element: r,
                isDehydrated: n,
                cache: t
            }, yo(a), e
        }

        function uh(e) {
            return e ? (e = Ii, e) : Ii
        }

        function dh(e, t, n, r, i, a) {
            i = uh(i), r.context === null ? r.context = i : r.pendingContext = i, r = xo(t), r.payload = {
                element: n
            }, a = a === void 0 ? null : a, a !== null && (r.callback = a), n = So(e, r, t), n !== null && (Pd(n, e, t), Co(n, e, t))
        }

        function fh(e, t) {
            if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
                var n = e.retryLane;
                e.retryLane = n !== 0 && n < t ? n : t
            }
        }

        function ph(e, t) {
            fh(e, t), (e = e.alternate) && fh(e, t)
        }

        function mh(e) {
            if (e.tag === 13 || e.tag === 31) {
                var t = Ni(e, 67108864);
                t !== null && Pd(t, e, 67108864), ph(e, 67108864)
            }
        }

        function hh(e) {
            if (e.tag === 13 || e.tag === 31) {
                var t = jd();
                t = wt(t);
                var n = Ni(e, t);
                n !== null && Pd(n, e, t), ph(e, t)
            }
        }
        var gh = !0;

        function _h(e, t, n, r) {
            var i = E.T;
            E.T = null;
            var a = D.p;
            try {
                D.p = 2, yh(e, t, n, r)
            } finally {
                D.p = a, E.T = i
            }
        }

        function vh(e, t, n, r) {
            var i = E.T;
            E.T = null;
            var a = D.p;
            try {
                D.p = 8, yh(e, t, n, r)
            } finally {
                D.p = a, E.T = i
            }
        }

        function yh(e, t, n, r) {
            if (gh) {
                var i = bh(r);
                if (i === null) Kf(e, t, r, xh, n), Mh(e, r);
                else if (Ph(i, e, t, n, r)) r.stopPropagation();
                else if (Mh(e, r), t & 4 && -1 < jh.indexOf(e)) {
                    for (; i !== null;) {
                        var a = zt(i);
                        if (a !== null) switch (a.tag) {
                            case 3:
                                if (a = a.stateNode, a.current.memoizedState.isDehydrated) {
                                    var o = ft(a.pendingLanes);
                                    if (o !== 0) {
                                        var s = a;
                                        for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
                                            var c = 1 << 31 - at(o);
                                            s.entanglements[1] |= c, o &= ~c
                                        }
                                        Ef(a), !(W & 6) && (_d = qe() + 500, Df(0, !1))
                                    }
                                }
                                break;
                            case 31:
                            case 13:
                                s = Ni(a, 2), s !== null && Pd(s, a, 2), zd(), ph(a, 2)
                        }
                        if (a = bh(r), a === null && Kf(e, t, r, xh, n), a === i) break;
                        i = a
                    }
                    i !== null && r.stopPropagation()
                } else Kf(e, t, r, null, n)
            }
        }

        function bh(e) {
            return e = Tn(e), Sh(e)
        }
        var xh = null;

        function Sh(e) {
            if (xh = null, e = Rt(e), e !== null) {
                var t = o(e);
                if (t === null) e = null;
                else {
                    var n = t.tag;
                    if (n === 13) {
                        if (e = s(t), e !== null) return e;
                        e = null
                    } else if (n === 31) {
                        if (e = c(t), e !== null) return e;
                        e = null
                    } else if (n === 3) {
                        if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
                        e = null
                    } else t !== e && (e = null)
                }
            }
            return xh = e, null
        }

        function Ch(e) {
            switch (e) {
                case `beforetoggle`:
                case `cancel`:
                case `click`:
                case `close`:
                case `contextmenu`:
                case `copy`:
                case `cut`:
                case `auxclick`:
                case `dblclick`:
                case `dragend`:
                case `dragstart`:
                case `drop`:
                case `focusin`:
                case `focusout`:
                case `input`:
                case `invalid`:
                case `keydown`:
                case `keypress`:
                case `keyup`:
                case `mousedown`:
                case `mouseup`:
                case `paste`:
                case `pause`:
                case `play`:
                case `pointercancel`:
                case `pointerdown`:
                case `pointerup`:
                case `ratechange`:
                case `reset`:
                case `seeked`:
                case `submit`:
                case `toggle`:
                case `touchcancel`:
                case `touchend`:
                case `touchstart`:
                case `volumechange`:
                case `change`:
                case `selectionchange`:
                case `textInput`:
                case `compositionstart`:
                case `compositionend`:
                case `compositionupdate`:
                case `beforeblur`:
                case `afterblur`:
                case `beforeinput`:
                case `blur`:
                case `fullscreenchange`:
                case `fullscreenerror`:
                case `focus`:
                case `hashchange`:
                case `popstate`:
                case `select`:
                case `selectstart`:
                    return 2;
                case `drag`:
                case `dragenter`:
                case `dragexit`:
                case `dragleave`:
                case `dragover`:
                case `mousemove`:
                case `mouseout`:
                case `mouseover`:
                case `pointermove`:
                case `pointerout`:
                case `pointerover`:
                case `resize`:
                case `scroll`:
                case `touchmove`:
                case `wheel`:
                case `mouseenter`:
                case `mouseleave`:
                case `pointerenter`:
                case `pointerleave`:
                    return 8;
                case `message`:
                    switch (Je()) {
                        case Ye:
                            return 2;
                        case Xe:
                            return 8;
                        case Ze:
                        case Qe:
                            return 32;
                        case $e:
                            return 268435456;
                        default:
                            return 32
                    }
                default:
                    return 32
            }
        }
        var wh = !1,
            Th = null,
            Eh = null,
            Dh = null,
            Oh = new Map,
            kh = new Map,
            Ah = [],
            jh = `mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset`.split(` `);

        function Mh(e, t) {
            switch (e) {
                case `focusin`:
                case `focusout`:
                    Th = null;
                    break;
                case `dragenter`:
                case `dragleave`:
                    Eh = null;
                    break;
                case `mouseover`:
                case `mouseout`:
                    Dh = null;
                    break;
                case `pointerover`:
                case `pointerout`:
                    Oh.delete(t.pointerId);
                    break;
                case `gotpointercapture`:
                case `lostpointercapture`:
                    kh.delete(t.pointerId)
            }
        }

        function Nh(e, t, n, r, i, a) {
            return e === null || e.nativeEvent !== a ? (e = {
                blockedOn: t,
                domEventName: n,
                eventSystemFlags: r,
                nativeEvent: a,
                targetContainers: [i]
            }, t !== null && (t = zt(t), t !== null && mh(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i), e)
        }

        function Ph(e, t, n, r, i) {
            switch (t) {
                case `focusin`:
                    return Th = Nh(Th, e, t, n, r, i), !0;
                case `dragenter`:
                    return Eh = Nh(Eh, e, t, n, r, i), !0;
                case `mouseover`:
                    return Dh = Nh(Dh, e, t, n, r, i), !0;
                case `pointerover`:
                    var a = i.pointerId;
                    return Oh.set(a, Nh(Oh.get(a) || null, e, t, n, r, i)), !0;
                case `gotpointercapture`:
                    return a = i.pointerId, kh.set(a, Nh(kh.get(a) || null, e, t, n, r, i)), !0
            }
            return !1
        }

        function Fh(e) {
            var t = Rt(e.target);
            if (t !== null) {
                var n = o(t);
                if (n !== null) {
                    if (t = n.tag, t === 13) {
                        if (t = s(n), t !== null) {
                            e.blockedOn = t, Dt(e.priority, function() {
                                hh(n)
                            });
                            return
                        }
                    } else if (t === 31) {
                        if (t = c(n), t !== null) {
                            e.blockedOn = t, Dt(e.priority, function() {
                                hh(n)
                            });
                            return
                        }
                    } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
                        e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
                        return
                    }
                }
            }
            e.blockedOn = null
        }

        function Ih(e) {
            if (e.blockedOn !== null) return !1;
            for (var t = e.targetContainers; 0 < t.length;) {
                var n = bh(e.nativeEvent);
                if (n === null) {
                    n = e.nativeEvent;
                    var r = new n.constructor(n.type, n);
                    wn = r, n.target.dispatchEvent(r), wn = null
                } else return t = zt(n), t !== null && mh(t), e.blockedOn = n, !1;
                t.shift()
            }
            return !0
        }

        function Lh(e, t, n) {
            Ih(e) && n.delete(t)
        }

        function Rh() {
            wh = !1, Th !== null && Ih(Th) && (Th = null), Eh !== null && Ih(Eh) && (Eh = null), Dh !== null && Ih(Dh) && (Dh = null), Oh.forEach(Lh), kh.forEach(Lh)
        }

        function zh(e, n) {
            e.blockedOn === n && (e.blockedOn = null, wh || (wh = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, Rh)))
        }
        var Bh = null;

        function Vh(e) {
            Bh !== e && (Bh = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
                Bh === e && (Bh = null);
                for (var t = 0; t < e.length; t += 3) {
                    var n = e[t],
                        r = e[t + 1],
                        i = e[t + 2];
                    if (typeof r != `function`) {
                        if (Sh(r || n) === null) continue;
                        break
                    }
                    var a = zt(n);
                    a !== null && (e.splice(t, 3), t -= 3, rc(a, {
                        pending: !0,
                        data: i,
                        method: n.method,
                        action: r
                    }, r, i))
                }
            }))
        }

        function Hh(e) {
            function t(t) {
                return zh(t, e)
            }
            Th !== null && zh(Th, e), Eh !== null && zh(Eh, e), Dh !== null && zh(Dh, e), Oh.forEach(t), kh.forEach(t);
            for (var n = 0; n < Ah.length; n++) {
                var r = Ah[n];
                r.blockedOn === e && (r.blockedOn = null)
            }
            for (; 0 < Ah.length && (n = Ah[0], n.blockedOn === null);) Fh(n), n.blockedOn === null && Ah.shift();
            if (n = (e.ownerDocument || e).$$reactFormReplay, n != null)
                for (r = 0; r < n.length; r += 3) {
                    var i = n[r],
                        a = n[r + 1],
                        o = i[jt] || null;
                    if (typeof a == `function`) o || Vh(n);
                    else if (o) {
                        var s = null;
                        if (a && a.hasAttribute(`formAction`)) {
                            if (i = a, o = a[jt] || null) s = o.formAction;
                            else if (Sh(i) !== null) continue
                        } else s = o.action;
                        typeof s == `function` ? n[r + 1] = s : (n.splice(r, 3), r -= 3), Vh(n)
                    }
                }
        }

        function Uh() {
            function e(e) {
                e.canIntercept && e.info === `react-transition` && e.intercept({
                    handler: function() {
                        return new Promise(function(e) {
                            return i = e
                        })
                    },
                    focusReset: `manual`,
                    scroll: `manual`
                })
            }

            function t() {
                i !== null && (i(), i = null), r || setTimeout(n, 20)
            }

            function n() {
                if (!r && !navigation.transition) {
                    var e = navigation.currentEntry;
                    e && e.url != null && navigation.navigate(e.url, {
                        state: e.getState(),
                        info: `react-transition`,
                        history: `replace`
                    })
                }
            }
            if (typeof navigation == `object`) {
                var r = !1,
                    i = null;
                return navigation.addEventListener(`navigate`, e), navigation.addEventListener(`navigatesuccess`, t), navigation.addEventListener(`navigateerror`, t), setTimeout(n, 100),
                    function() {
                        r = !0, navigation.removeEventListener(`navigate`, e), navigation.removeEventListener(`navigatesuccess`, t), navigation.removeEventListener(`navigateerror`, t), i !== null && (i(), i = null)
                    }
            }
        }

        function Wh(e) {
            this._internalRoot = e
        }
        Gh.prototype.render = Wh.prototype.render = function(e) {
            var t = this._internalRoot;
            if (t === null) throw Error(i(409));
            dh(t.current, jd(), e, t, null, null)
        }, Gh.prototype.unmount = Wh.prototype.unmount = function() {
            var e = this._internalRoot;
            if (e !== null) {
                this._internalRoot = null;
                var t = e.containerInfo;
                dh(e.current, 2, null, e, null, null), zd(), t[Mt] = null
            }
        };

        function Gh(e) {
            this._internalRoot = e
        }
        Gh.prototype.unstable_scheduleHydration = function(e) {
            if (e) {
                var t = Et();
                e = {
                    blockedOn: null,
                    target: e,
                    priority: t
                };
                for (var n = 0; n < Ah.length && t !== 0 && t < Ah[n].priority; n++);
                Ah.splice(n, 0, e), n === 0 && Fh(e)
            }
        };
        var Kh = n.version;
        if (Kh !== `19.3.1`) throw Error(i(527, Kh, `19.3.1`));
        D.findDOMNode = function(e) {
            var t = e._reactInternals;
            if (t === void 0) throw typeof e.render == `function` ? Error(i(188)) : (e = Object.keys(e).join(`,`), Error(i(268, e)));
            return e = u(t), e = e === null ? null : d(e), e = e === null ? null : e.stateNode, e
        };
        var qh = {
            bundleType: 0,
            version: `19.3.1`,
            rendererPackageName: `react-dom`,
            currentDispatcherRef: E,
            reconcilerVersion: `19.3.1`
        };
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < `u`) {
            var Jh = __REACT_DEVTOOLS_GLOBAL_HOOK__;
            if (!Jh.isDisabled && Jh.supportsFiber) try {
                nt = Jh.inject(qh), rt = Jh
            } catch {}
        }
        e.createRoot = function(e, t) {
            if (!a(e)) throw Error(i(299));
            var n = !1,
                r = ``,
                o = Ec,
                s = Dc,
                c = Oc;
            return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (o = t.onUncaughtError), t.onCaughtError !== void 0 && (s = t.onCaughtError), t.onRecoverableError !== void 0 && (c = t.onRecoverableError)), t = lh(e, 1, !1, null, null, n, r, null, o, s, c, Uh), e[Mt] = t.current, Wf(e), new Wh(t)
        }
    })),
    oi = o(((e, t) => {
        function n() {
            if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < `u` && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == `function`) try {
                __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n)
            } catch (e) {
                console.error(e)
            }
        }
        n(), t.exports = ai()
    }))(),
    si = /^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i,
    ci = /^[\\/]{2}/;

function li(e, t) {
    return t + e.replace(/\\/g, `/`)
}
var ui = `popstate`;

function di(e) {
    return typeof e == `object` && !!e && `pathname` in e && `search` in e && `hash` in e && `state` in e && `key` in e
}

function fi(e = {}) {
    function t(e, t) {
        let n = t.state ?.masked,
            {
                pathname: r,
                search: i,
                hash: a
            } = n || e.location;
        return gi(``, {
            pathname: r,
            search: i,
            hash: a
        }, t.state && t.state.usr || null, t.state && t.state.key || `default`, n ? {
            pathname: e.location.pathname,
            search: e.location.search,
            hash: e.location.hash
        } : void 0)
    }

    function n(e, t) {
        return typeof t == `string` ? t : _i(t)
    }
    return yi(t, n, null, e)
}

function N(e, t) {
    if (e === !1 || e == null) throw Error(t)
}

function pi(e, t) {
    if (!e) {
        typeof console < `u` && console.warn(t);
        try {
            throw Error(t)
        } catch {}
    }
}

function mi() {
    return Math.random().toString(36).substring(2, 10)
}

function hi(e, t) {
    return {
        usr: e.state,
        key: e.key,
        idx: t,
        masked: e.mask ? {
            pathname: e.pathname,
            search: e.search,
            hash: e.hash
        } : void 0
    }
}

function gi(e, t, n = null, r, i) {
    return {
        pathname: typeof e == `string` ? e : e.pathname,
        search: ``,
        hash: ``,
        ...typeof t == `string` ? vi(t) : t,
        state: n,
        key: t && t.key || r || mi(),
        mask: i
    }
}

function _i({
    pathname: e = `/`,
    search: t = ``,
    hash: n = ``
}) {
    return t && t !== `?` && (e += t.charAt(0) === `?` ? t : `?` + t), n && n !== `#` && (e += n.charAt(0) === `#` ? n : `#` + n), e
}

function vi(e) {
    let t = {};
    if (e) {
        let n = e.indexOf(`#`);
        n >= 0 && (t.hash = e.substring(n), e = e.substring(0, n));
        let r = e.indexOf(`?`);
        r >= 0 && (t.search = e.substring(r), e = e.substring(0, r)), e && (t.pathname = e)
    }
    return t
}

function yi(e, t, n, r = {}) {
    let {
        window: i = document.defaultView,
        v5Compat: a = !1
    } = r, o = i.history, s = `POP`, c = null, l = u();
    l ?? (l = 0, o.replaceState({ ...o.state,
        idx: l
    }, ``));

    function u() {
        return (o.state || {
            idx: null
        }).idx
    }

    function d() {
        s = `POP`;
        let e = u(),
            t = e == null ? null : e - l;
        l = e, c && c({
            action: s,
            location: h.location,
            delta: t
        })
    }

    function f(e, t) {
        s = `PUSH`;
        let r = di(e) ? e : gi(h.location, e, t);
        n && n(r, e), l = u() + 1;
        let d = hi(r, l),
            f = h.createHref(r.mask || r);
        try {
            o.pushState(d, ``, f)
        } catch (e) {
            if (e instanceof DOMException && e.name === `DataCloneError`) throw e;
            i.location.assign(f)
        }
        a && c && c({
            action: s,
            location: h.location,
            delta: 1
        })
    }

    function p(e, t) {
        s = `REPLACE`;
        let r = di(e) ? e : gi(h.location, e, t);
        n && n(r, e), l = u();
        let i = hi(r, l),
            d = h.createHref(r.mask || r);
        o.replaceState(i, ``, d), a && c && c({
            action: s,
            location: h.location,
            delta: 0
        })
    }

    function m(e) {
        return bi(i, e)
    }
    let h = {
        get action() {
            return s
        },
        get location() {
            return e(i, o)
        },
        listen(e) {
            if (c) throw Error(`A history only accepts one active listener`);
            return i.addEventListener(ui, d), c = e, () => {
                i.removeEventListener(ui, d), c = null
            }
        },
        createHref(e) {
            return t(i, e)
        },
        createURL: m,
        encodeLocation(e) {
            let t = m(e);
            return {
                pathname: t.pathname,
                search: t.search,
                hash: t.hash
            }
        },
        push: f,
        replace: p,
        go(e) {
            return o.go(e)
        }
    };
    return h
}

function bi(e, t, n = !1) {
    let r = `http://localhost`;
    e && (r = e.location.origin === `null` ? e.location.href : e.location.origin), N(r, `No window.location.(origin|href) available to create URL`);
    let i = typeof t == `string` ? t : _i(t);
    return i = i.replace(/ $/, `%20`), !n && ci.test(i) && (i = r + i), new URL(i, r)
}
var xi = new URL(`http://localhost`);

function Si(e) {
    if (e.createURL) return e.createURL(`/`);
    try {
        return new URL(e.createHref(`/`), xi)
    } catch {
        return xi
    }
}

function Ci(e, t) {
    return e.origin === t.origin && (e.origin !== `null` || e.protocol === t.protocol && e.host === t.host)
}

function wi(e, t) {
    if (e.startsWith(`//`)) return !0;
    let n = t.protocol.toLowerCase();
    return e.toLowerCase().startsWith(n) ? t.host === `` || e.slice(n.length).startsWith(`//`) : !1
}

function Ti(e) {
    let t = e.replace(/[\t\n\r]/g, ``),
        n = 0;
    for (; t.charCodeAt(n) <= 32;) n++;
    if (t = t.slice(n), !si.test(t)) return;
    let r;
    try {
        r = new URL(e, xi)
    } catch {
        return
    }
    if (!wi(e, r)) throw Error(`External navigation is not allowed`)
}

function Ei(e, t, n, r) {
    let i = null;
    try {
        i = e == null ? null : new URL(e, n)
    } catch {}
    let a = new URL(t, n),
        o = i != null && !Ci(i, n),
        s = !Ci(a, n);
    if (r === `reject`) {
        if (o || s) throw Error(`External navigation is not allowed`)
    } else if (s && (i == null || !wi(e, i) || !Ci(i, a))) throw Error(`External navigation is not allowed`)
}

function Di(e, t, n = `/`) {
    return Oi(e, t, n, !1)
}

function Oi(e, t, n, r, i) {
    let a = P((typeof t == `string` ? vi(t) : t).pathname || `/`, n);
    if (a == null) return null;
    let o = i ?? ki(e),
        s = null,
        c = qi(a);
    for (let e = 0; s == null && e < o.length; ++e) s = Hi(o[e], c, r);
    return s
}

function ki(e) {
    let t = Ai(e);
    return Mi(t), t
}

function Ai(e, t = [], n = [], r = ``, i = !1) {
    let a = (e, a, o = i, s) => {
        let c = {
            relativePath: s === void 0 ? e.path || `` : s,
            caseSensitive: e.caseSensitive === !0,
            childrenIndex: a,
            route: e
        };
        if (c.relativePath.startsWith(`/`)) {
            if (!c.relativePath.startsWith(r) && o) return;
            N(c.relativePath.startsWith(r), `Absolute route path "${c.relativePath}" nested under path "${r}" is not valid. An absolute child route path must start with the combined path of all its parent routes.`), c.relativePath = c.relativePath.slice(r.length)
        }
        let l = ta([r, c.relativePath]),
            u = n.concat(c);
        e.children && e.children.length > 0 && (N(e.index !== !0, `Index routes must not have child routes. Please remove all child routes from route path "${l}".`), Ai(e.children, t, u, l, o)), (e.path != null || e.index) && t.push({
            path: l,
            score: Bi(l, e.index),
            routesMeta: u.map((e, t) => {
                let [n, r] = Ki(e.relativePath, e.caseSensitive, t === u.length - 1);
                return { ...e,
                    matcher: n,
                    compiledParams: r
                }
            })
        })
    };
    return e.forEach((e, t) => {
        if (e.path === `` || !e.path ?.includes(`?`)) a(e, t);
        else
            for (let n of ji(e.path)) a(e, t, !0, n)
    }), t
}

function ji(e) {
    let t = e.split(`/`);
    if (t.length === 0) return [];
    let [n, ...r] = t, i = n.endsWith(`?`), a = n.replace(/\?$/, ``);
    if (r.length === 0) return i ? [a, ``] : [a];
    let o = ji(r.join(`/`)),
        s = [];
    return s.push(...o.map(e => e === `` ? a : [a, e].join(`/`))), i && s.push(...o), s.map(t => e.startsWith(`/`) && t === `` ? `/` : t)
}

function Mi(e) {
    e.sort((e, t) => e.score === t.score ? Vi(e.routesMeta.map(e => e.childrenIndex), t.routesMeta.map(e => e.childrenIndex)) : t.score - e.score)
}
var Ni = /^:[\w-]+$/,
    Pi = 3,
    Fi = 2,
    Ii = 1,
    Li = 10,
    Ri = -2,
    zi = e => e === `*`;

function Bi(e, t) {
    let n = e.split(`/`),
        r = n.length;
    return n.some(zi) && (r += Ri), t && (r += Fi), n.filter(e => !zi(e)).reduce((e, t) => e + (Ni.test(t) ? Pi : t === `` ? Ii : Li), r)
}

function Vi(e, t) {
    return e.length === t.length && e.slice(0, -1).every((e, n) => e === t[n]) ? e[e.length - 1] - t[t.length - 1] : 0
}

function Hi(e, t, n = !1) {
    let {
        routesMeta: r
    } = e, i = {}, a = `/`, o = [];
    for (let e = 0; e < r.length; ++e) {
        let s = r[e],
            c = e === r.length - 1,
            l = a === `/` ? t : t.slice(a.length) || `/`,
            u = {
                path: s.relativePath,
                caseSensitive: s.caseSensitive,
                end: c
            },
            d = s.matcher && s.compiledParams ? Gi(u, l, s.matcher, s.compiledParams) : Wi(u, l),
            f = s.route;
        if (!d && c && n && !r[r.length - 1].route.index && (d = Wi({
                path: s.relativePath,
                caseSensitive: s.caseSensitive,
                end: !1
            }, l)), !d) return null;
        Object.assign(i, d.params), o.push({
            params: i,
            pathname: ta([a, d.pathname]),
            pathnameBase: ra(ta([a, d.pathnameBase])),
            route: f
        }), d.pathnameBase !== `/` && (a = ta([a, d.pathnameBase]))
    }
    return o
}
var Ui = 12;

function Wi(e, t) {
    typeof e == `string` && (e = {
        path: e,
        caseSensitive: !1,
        end: !0
    });
    let {
        path: n
    } = e, r = 0;
    for (let e = n.indexOf(`?`); e !== -1; e = n.indexOf(`?`, e + 1))
        if (++r > Ui) throw Error(`Path pattern ${JSON.stringify(n)} exceeds the limit of ${Ui} optional segments.`);
    let [i, a] = Ki(n, e.caseSensitive, e.end);
    return Gi(e, t, i, a)
}

function Gi(e, t, n, r) {
    let i = t.match(n);
    if (!i) return null;
    let a = i[0],
        o = na(a, 1),
        s = i.slice(1);
    return {
        params: r.reduce((e, {
            paramName: t,
            isOptional: n
        }, r) => {
            if (t === `*`) {
                let e = s[r] || ``;
                o = na(a.slice(0, a.length - e.length), 1)
            }
            let i = s[r];
            return e[t] = n && !i ? void 0 : (i || ``).replace(/%2F/g, `/`), e
        }, {}),
        pathname: a,
        pathnameBase: o,
        pattern: e
    }
}

function Ki(e, t = !1, n = !0) {
    pi(e === `*` || !e.endsWith(`*`) || e.endsWith(`/*`), `Route path "${e}" will be treated as if it were "${e.replace(/\*$/,`/*`)}" because the \`*\` character must always follow a \`/\` in the pattern. To get rid of this warning, please change the route path to "${e.replace(/\*$/,`/*`)}".`);
    let r = [],
        i = `^` + e.replace(/\/*\*?$/, ``).replace(/^\/*/, `/`).replace(/[\\.*+^${}|()[\]]/g, `\\$&`).replace(/\/:([\w-]+)(\?)?/g, (e, t, n, i, a) => {
            if (r.push({
                    paramName: t,
                    isOptional: n != null
                }), n) {
                let t = a.charAt(i + e.length);
                return t && t !== `/` ? `/([^\\/]*)` : `(?:/([^\\/]*))?`
            }
            return `/([^\\/]+)`
        }).replace(/\/([\w-]+)\?(\/|$)/g, `(/$1)?$2`);
    return e.endsWith(`*`) ? (r.push({
        paramName: `*`
    }), i += e === `*` || e === `/*` ? `(.*)$` : `(?:\\/(.+)|\\/*)$`) : n ? i += `\\/*$` : e !== `` && e !== `/` && (i += `(?:(?=\\/|$))`), [new RegExp(i, t ? void 0 : `i`), r]
}

function qi(e) {
    try {
        return e.split(`/`).map(e => decodeURIComponent(e).replace(/\//g, `%2F`)).join(`/`)
    } catch (t) {
        return pi(!1, `The URL path "${e}" could not be decoded because it is a malformed URL segment. This is probably due to a bad percent encoding (${t}).`), e
    }
}

function P(e, t) {
    if (t === `/`) return e;
    if (!e.toLowerCase().startsWith(t.toLowerCase())) return null;
    let n = t.endsWith(`/`) ? t.length - 1 : t.length,
        r = e.charAt(n);
    return r && r !== `/` ? null : e.slice(n) || `/`
}

function Ji(e, t = `/`) {
    let {
        pathname: n,
        search: r = ``,
        hash: i = ``
    } = typeof e == `string` ? vi(e) : e, a;
    return n ? (n = ea(n), a = n.startsWith(`/`) || n.startsWith(`\\`) ? Yi(n.substring(1), `/`) : Yi(n, t)) : a = t, {
        pathname: a,
        search: ia(r),
        hash: aa(i)
    }
}

function Yi(e, t) {
    let n = na(t).split(`/`);
    return e.split(`/`).forEach(e => {
        e === `..` ? n.length > 1 && n.pop() : e !== `.` && n.push(e)
    }), n.length > 1 ? n.join(`/`) : `/`
}

function Xi(e, t, n, r) {
    return `Cannot include a '${e}' character in a manually specified \`to.${t}\` field [${JSON.stringify(r)}].  Please separate it out to the \`to.${n}\` field. Alternatively you may provide the full path as a string in <Link to="..."> and the router will parse it for you.`
}

function Zi(e) {
    return e.filter((e, t) => t === 0 || e.route.path && e.route.path.length > 0)
}

function Qi(e) {
    let t = Zi(e);
    return t.map((e, n) => n === t.length - 1 ? e.pathname : e.pathnameBase)
}

function $i(e, t, n, r = !1) {
    let i;
    typeof e == `string` ? i = vi(e) : (i = { ...e
    }, N(!i.pathname || !i.pathname.includes(`?`), Xi(`?`, `pathname`, `search`, i)), N(!i.pathname || !i.pathname.includes(`#`), Xi(`#`, `pathname`, `hash`, i)), N(!i.search || !i.search.includes(`#`), Xi(`#`, `search`, `hash`, i)));
    let a = e === `` || i.pathname === ``,
        o = a ? `/` : i.pathname,
        s;
    if (o == null) s = n;
    else {
        let e = t.length - 1;
        if (!r && o.startsWith(`..`)) {
            let t = o.split(`/`);
            for (; t[0] === `..`;) t.shift(), --e;
            i.pathname = t.join(`/`)
        }
        s = e >= 0 ? t[e] : `/`
    }
    let c = Ji(i, s),
        l = o && o !== `/` && o.endsWith(`/`),
        u = (a || o === `.`) && n.endsWith(`/`);
    return !c.pathname.endsWith(`/`) && (l || u) && (c.pathname += `/`), c
}
var ea = e => e.replace(/[\\/]{2,}/g, `/`),
    ta = e => ea(e.join(`/`));

function na(e, t = 0) {
    let n = e.length;
    for (; n > t && e.charCodeAt(n - 1) === 47;) n--;
    return n === e.length ? e : e.slice(0, n)
}
var ra = e => na(e).replace(/^\/*/, `/`),
    ia = e => !e || e === `?` ? `` : e.startsWith(`?`) ? e : `?` + e,
    aa = e => !e || e === `#` ? `` : e.startsWith(`#`) ? e : `#` + e,
    oa = class {
        constructor(e, t, n, r = !1) {
            this.status = e, this.statusText = t || ``, this.internal = r, n instanceof Error ? (this.data = n.toString(), this.error = n) : this.data = n
        }
    };

function sa(e) {
    return e != null && typeof e.status == `number` && typeof e.statusText == `string` && typeof e.internal == `boolean` && `data` in e
}

function ca(e) {
    return ta(e.map(e => e.route.path).filter(Boolean)) || `/`
}
var F = typeof window < `u` && window.document !== void 0 && window.document.createElement !== void 0;

function I(e, t) {
    let n = e;
    if (typeof n != `string` || !si.test(n)) return {
        absoluteURL: void 0,
        isExternal: !1,
        to: n
    };
    let r = n,
        i = !1;
    if (F) try {
        let e = new URL(window.location.href),
            r = ci.test(n) ? new URL(li(n, e.protocol)) : new URL(n),
            a = P(r.pathname, t);
        r.origin === e.origin && a != null ? n = a + r.search + r.hash : i = !0
    } catch {
        pi(!1, `<Link to="${n}"> contains an invalid URL which will probably break when clicked - please update to a valid URL path.`)
    }
    return {
        absoluteURL: r,
        isExternal: i,
        to: n
    }
}
Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);
var la = [`POST`, `PUT`, `PATCH`, `DELETE`];
new Set(la);
var ua = [`GET`, ...la];
new Set(ua);
var da = [`about:`, `blob:`, `chrome:`, `chrome-untrusted:`, `content:`, `data:`, `devtools:`, `file:`, `filesystem:`, `javascript:`];

function fa(e) {
    try {
        return da.includes(new URL(e).protocol)
    } catch {
        return !1
    }
}
var pa = k.createContext(null);
pa.displayName = `DataRouter`;
var ma = k.createContext(null);
ma.displayName = `DataRouterState`;
var ha = k.createContext(!1);

function ga() {
    return k.useContext(ha)
}
var _a = k.createContext({
    isTransitioning: !1
});
_a.displayName = `ViewTransition`;
var va = k.createContext(new Map);
va.displayName = `Fetchers`;
var ya = k.createContext(null);
ya.displayName = `Await`;
var ba = k.createContext(null);
ba.displayName = `Navigation`;
var xa = k.createContext(null);
xa.displayName = `Location`;
var Sa = k.createContext({
    outlet: null,
    matches: [],
    isDataRoute: !1
});
Sa.displayName = `Route`;
var Ca = k.createContext(null);
Ca.displayName = `RouteError`;
var wa = `REACT_ROUTER_ERROR`,
    Ta = `REDIRECT`,
    Ea = `ROUTE_ERROR_RESPONSE`;

function Da(e) {
    if (e.startsWith(`${wa}:${Ta}:{`)) try {
        let t = JSON.parse(e.slice(28));
        if (typeof t == `object` && t && typeof t.status == `number` && typeof t.statusText == `string` && typeof t.location == `string` && typeof t.reloadDocument == `boolean` && typeof t.replace == `boolean`) return t
    } catch {}
}

function Oa(e) {
    if (e.startsWith(`${wa}:${Ea}:{`)) try {
        let t = JSON.parse(e.slice(40));
        if (typeof t == `object` && t && typeof t.status == `number` && typeof t.statusText == `string`) return new oa(t.status, t.statusText, t.data)
    } catch {}
}

function ka(e, {
    relative: t
} = {}) {
    N(Aa(), `useHref() may be used only in the context of a <Router> component.`);
    let {
        basename: n,
        navigator: r
    } = k.useContext(ba), {
        hash: i,
        pathname: a,
        search: o
    } = Ia(e, {
        relative: t
    }), s = a;
    return n !== `/` && (s = a === `/` ? n : ta([n, a])), r.createHref({
        pathname: s,
        search: o,
        hash: i
    })
}

function Aa() {
    return k.useContext(xa) != null
}

function ja() {
    return N(Aa(), `useLocation() may be used only in the context of a <Router> component.`), k.useContext(xa).location
}
var Ma = `You should call navigate() in a React.useEffect(), not when your component is first rendered.`;

function Na(e) {
    k.useContext(ba).static || k.useLayoutEffect(e)
}

function Pa() {
    let {
        isDataRoute: e
    } = k.useContext(Sa);
    return e ? $a() : Fa()
}

function Fa() {
    N(Aa(), `useNavigate() may be used only in the context of a <Router> component.`);
    let e = k.useContext(pa),
        {
            basename: t,
            navigator: n
        } = k.useContext(ba),
        {
            matches: r
        } = k.useContext(Sa),
        {
            pathname: i
        } = ja(),
        a = JSON.stringify(Qi(r)),
        o = k.useRef(!1);
    return Na(() => {
        o.current = !0
    }), k.useCallback((r, s = {}) => {
        if (pi(o.current, Ma), !o.current) return;
        if (typeof r == `number`) {
            n.go(r);
            return
        }
        let c = $i(r, JSON.parse(a), i, s.relative === `path`);
        e == null && t !== `/` && (c.pathname = c.pathname === `/` ? t : ta([t, c.pathname])), Ei(typeof r == `string` ? r : _i(r), n.createHref(c), Si(n), `reject`), (s.replace ? n.replace : n.push)(c, s.state, s)
    }, [t, n, a, i, e])
}
k.createContext(null);

function Ia(e, {
    relative: t
} = {}) {
    let {
        matches: n
    } = k.useContext(Sa), {
        pathname: r
    } = ja(), i = JSON.stringify(Qi(n));
    return k.useMemo(() => $i(e, JSON.parse(i), r, t === `path`), [e, i, r, t])
}

function La(e, t) {
    return Ra(e, t)
}

function Ra(e, t, n) {
    N(Aa(), `useRoutes() may be used only in the context of a <Router> component.`);
    let {
        navigator: r
    } = k.useContext(ba), {
        matches: i
    } = k.useContext(Sa), a = i[i.length - 1], o = a ? a.params : {}, s = a ? a.pathname : `/`, c = a ? a.pathnameBase : `/`, l = a && a.route; {
        let e = l && l.path || ``;
        to(s, !l || e.endsWith(`*`) || e.endsWith(`*?`), `You rendered descendant <Routes> (or called \`useRoutes()\`) at "${s}" (under <Route path="${e}">) but the parent route path has no trailing "*". This means if you navigate deeper, the parent won't match anymore and therefore the child routes will never render.

Please change the parent <Route path="${e}"> to <Route path="${e===`/`?`*`:`${e}/*`}">.`)
    }
    let u = ja(),
        d;
    if (t) {
        let e = typeof t == `string` ? vi(t) : t;
        N(c === `/` || e.pathname ?.startsWith(c), `When overriding the location using \`<Routes location>\` or \`useRoutes(routes, location)\`, the location pathname must begin with the portion of the URL pathname that was matched by all parent routes. The current pathname base is "${c}" but pathname "${e.pathname}" was given in the \`location\` prop.`), d = e
    } else d = u;
    let f = d.pathname || `/`,
        p = f;
    if (c !== `/`) {
        let e = c.replace(/^\//, ``).split(`/`);
        p = `/` + f.replace(/^\//, ``).split(`/`).slice(e.length).join(`/`)
    }
    let m = n && n.state.matches.length ? n.state.matches.map(e => Object.assign(e, {
        route: n.manifest[e.route.id] || e.route
    })) : Di(e, {
        pathname: p
    });
    pi(l || m != null, `No routes matched location "${d.pathname}${d.search}${d.hash}" `), pi(m == null || m[m.length - 1].route.element !== void 0 || m[m.length - 1].route.Component !== void 0 || m[m.length - 1].route.lazy !== void 0, `Matched leaf route at location "${d.pathname}${d.search}${d.hash}" does not have an element or Component. This means it will render an <Outlet /> with a null value by default resulting in an "empty" page.`);
    let h = Ga(m && m.map(e => Object.assign({}, e, {
        params: Object.assign({}, o, e.params),
        pathname: ta([c, r.encodeLocation ? r.encodeLocation(e.pathname.replace(/%/g, `%25`).replace(/\?/g, `%3F`).replace(/#/g, `%23`)).pathname : e.pathname]),
        pathnameBase: e.pathnameBase === `/` ? c : ta([c, r.encodeLocation ? r.encodeLocation(e.pathnameBase.replace(/%/g, `%25`).replace(/\?/g, `%3F`).replace(/#/g, `%23`)).pathname : e.pathnameBase])
    })), i, n);
    return t && h ? k.createElement(xa.Provider, {
        value: {
            location: {
                pathname: `/`,
                search: ``,
                hash: ``,
                state: null,
                key: `default`,
                mask: void 0,
                ...d
            },
            navigationType: `POP`
        }
    }, h) : h
}

function za() {
    let e = Qa(),
        t = sa(e) ? `${e.status} ${e.statusText}` : e instanceof Error ? e.message : JSON.stringify(e),
        n = e instanceof Error ? e.stack : null,
        r = `rgba(200,200,200, 0.5)`,
        i = {
            padding: `0.5rem`,
            backgroundColor: r
        },
        a = {
            padding: `2px 4px`,
            backgroundColor: r
        },
        o = null;
    return console.error(`Error handled by React Router default ErrorBoundary:`, e), o = k.createElement(k.Fragment, null, k.createElement(`p`, null, `💿 Hey developer 👋`), k.createElement(`p`, null, `You can provide a way better UX than this when your app throws errors by providing your own `, k.createElement(`code`, {
        style: a
    }, `ErrorBoundary`), ` or`, ` `, k.createElement(`code`, {
        style: a
    }, `errorElement`), ` prop on your route.`)), k.createElement(k.Fragment, null, k.createElement(`h2`, null, `Unexpected Application Error!`), k.createElement(`h3`, {
        style: {
            fontStyle: `italic`
        }
    }, t), n ? k.createElement(`pre`, {
        style: i
    }, n) : null, o)
}
var Ba = k.createElement(za, null),
    Va = class extends k.Component {
        constructor(e) {
            super(e), this.state = {
                location: e.location,
                revalidation: e.revalidation,
                error: e.error
            }
        }
        static getDerivedStateFromError(e) {
            return {
                error: e
            }
        }
        static getDerivedStateFromProps(e, t) {
            return t.location !== e.location || t.revalidation !== `idle` && e.revalidation === `idle` ? {
                error: e.error,
                location: e.location,
                revalidation: e.revalidation
            } : {
                error: e.error === void 0 ? t.error : e.error,
                location: t.location,
                revalidation: e.revalidation || t.revalidation
            }
        }
        componentDidCatch(e, t) {
            this.props.onError ? this.props.onError(e, t) : console.error(`React Router caught the following error during render`, e)
        }
        render() {
            let e = this.state.error;
            if (this.context && typeof e == `object` && e && `digest` in e && typeof e.digest == `string`) {
                let t = Oa(e.digest);
                t && (e = t)
            }
            let t = e === void 0 ? this.props.children : k.createElement(Sa.Provider, {
                value: this.props.routeContext
            }, k.createElement(Ca.Provider, {
                value: e,
                children: this.props.component
            }));
            return this.context ? k.createElement(Ua, {
                error: e
            }, t) : t
        }
    };
Va.contextType = ha;
var Ha = new WeakMap;

function Ua({
    children: e,
    error: t
}) {
    let {
        basename: n,
        navigator: r
    } = k.useContext(ba);
    if (typeof t == `object` && t && `digest` in t && typeof t.digest == `string`) {
        let e = Da(t.digest);
        if (e) {
            let i = Ha.get(t);
            if (i) throw i;
            let a = I(e.location, n),
                o = a.absoluteURL || a.to;
            if (Ei(e.location, o, Si(r), `allow-explicit`), fa(o)) throw Error(`Invalid redirect location`);
            if (F && !Ha.get(t)) {
                if (a.isExternal || e.reloadDocument) window.location.href = o;
                else {
                    let n = Promise.resolve().then(() => window.__reactRouterDataRouter.navigate(a.to, {
                        replace: e.replace
                    }));
                    throw Ha.set(t, n), n
                }
            }
            return k.createElement(`meta`, {
                httpEquiv: `refresh`,
                content: `0;url=${o}`
            })
        }
    }
    return e
}

function Wa({
    routeContext: e,
    match: t,
    children: n
}) {
    let r = k.useContext(pa);
    return r && r.static && r.staticContext && (t.route.errorElement || t.route.ErrorBoundary) && (r.staticContext._deepestRenderedBoundaryId = t.route.id), k.createElement(Sa.Provider, {
        value: e
    }, n)
}

function Ga(e, t = [], n) {
    let r = n ?.state;
    if (e == null) {
        if (!r) return null;
        if (r.errors) e = r.matches;
        else if (t.length === 0 && !r.initialized && r.matches.length > 0) e = r.matches;
        else return null
    }
    let i = e,
        a = r ?.errors;
    if (a != null) {
        let e = i.findIndex(e => e.route.id && a ?.[e.route.id] !== void 0);
        N(e >= 0, `Could not find a matching route for errors on route IDs: ${Object.keys(a).join(`,`)}`), i = i.slice(0, Math.min(i.length, e + 1))
    }
    let o = !1,
        s = -1;
    if (n && r) {
        o = r.renderFallback;
        for (let e = 0; e < i.length; e++) {
            let t = i[e];
            if ((t.route.HydrateFallback || t.route.hydrateFallbackElement) && (s = e), t.route.id) {
                let {
                    loaderData: e,
                    errors: a
                } = r, c = t.route.loader && !e.hasOwnProperty(t.route.id) && (!a || a[t.route.id] === void 0);
                if (t.route.lazy || c) {
                    n.isStatic && (o = !0), i = s >= 0 ? i.slice(0, s + 1) : [i[0]];
                    break
                }
            }
        }
    }
    let c = n ?.onError,
        l = r && c ? (e, t) => {
            c(e, {
                location: r.location,
                params: r.matches ?.[0] ?.params ?? {},
                pattern: ca(r.matches),
                errorInfo: t
            })
        } : void 0;
    return i.reduceRight((e, n, c) => {
        let u, d = !1,
            f = null,
            p = null;
        r && (u = a && n.route.id ? a[n.route.id] : void 0, f = n.route.errorElement || Ba, o && (s < 0 && c === 0 ? (to(`route-fallback`, !1, "No `HydrateFallback` element provided to render during initial hydration"), d = !0, p = null) : s === c && (d = !0, p = n.route.hydrateFallbackElement || null)));
        let m = t.concat(i.slice(0, c + 1)),
            h = () => {
                let t;
                return t = u ? f : d ? p : n.route.Component ? k.createElement(n.route.Component, null) : n.route.element ? n.route.element : e, k.createElement(Wa, {
                    match: n,
                    routeContext: {
                        outlet: e,
                        matches: m,
                        isDataRoute: r != null
                    },
                    children: t
                })
            };
        return r && (n.route.ErrorBoundary || n.route.errorElement || c === 0) ? k.createElement(Va, {
            location: r.location,
            revalidation: r.revalidation,
            component: f,
            error: u,
            children: h(),
            routeContext: {
                outlet: null,
                matches: m,
                isDataRoute: !0
            },
            onError: l
        }) : h()
    }, null)
}

function Ka(e) {
    return `${e} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`
}

function qa(e) {
    let t = k.useContext(pa);
    return N(t, Ka(e)), t
}

function Ja(e) {
    let t = k.useContext(ma);
    return N(t, Ka(e)), t
}

function Ya(e) {
    let t = k.useContext(Sa);
    return N(t, Ka(e)), t
}

function Xa(e) {
    let t = Ya(e),
        n = t.matches[t.matches.length - 1];
    return N(n.route.id, `${e} can only be used on routes that contain a unique "id"`), n.route.id
}

function Za() {
    return Xa(`useRouteId`)
}

function Qa() {
    let e = k.useContext(Ca),
        t = Ja(`useRouteError`),
        n = Xa(`useRouteError`);
    return e === void 0 ? t.errors ?.[n] : e
}

function $a() {
    let {
        router: e
    } = qa(`useNavigate`), t = Xa(`useNavigate`), n = k.useRef(!1);
    return Na(() => {
        n.current = !0
    }), k.useCallback(async (r, i = {}) => {
        pi(n.current, Ma), n.current && (typeof r == `number` ? await e.navigate(r) : await e.navigate(r, {
            fromRouteId: t,
            ...i
        }))
    }, [e, t])
}
var eo = {};

function to(e, t, n) {
    !t && !eo[e] && (eo[e] = !0, pi(!1, n))
}
k.memo(no);

function no({
    routes: e,
    manifest: t,
    future: n,
    state: r,
    isStatic: i,
    onError: a
}) {
    return Ra(e, void 0, {
        manifest: t,
        state: r,
        isStatic: i,
        onError: a,
        future: n
    })
}

function ro({
    basename: e = `/`,
    children: t = null,
    location: n,
    navigationType: r = `POP`,
    navigator: i,
    static: a = !1,
    useTransitions: o
}) {
    N(!Aa(), `You cannot render a <Router> inside another <Router>. You should never have more than one in your app.`);
    let s = e.replace(/^\/*/, `/`),
        c = k.useMemo(() => ({
            basename: s,
            navigator: i,
            static: a,
            useTransitions: o,
            future: {}
        }), [s, i, a, o]);
    typeof n == `string` && (n = vi(n));
    let {
        pathname: l = `/`,
        search: u = ``,
        hash: d = ``,
        state: f = null,
        key: p = `default`,
        mask: m
    } = n, h = k.useMemo(() => {
        let e = P(l, s);
        return e == null ? null : {
            location: {
                pathname: e,
                search: u,
                hash: d,
                state: f,
                key: p,
                mask: m
            },
            navigationType: r
        }
    }, [s, l, u, d, f, p, r, m]);
    return pi(h != null, `<Router basename="${s}"> is not able to match the URL "${l}${u}${d}" because it does not start with the basename, so the <Router> won't render anything.`), h == null ? null : k.createElement(ba.Provider, {
        value: c
    }, k.createElement(xa.Provider, {
        children: t,
        value: h
    }))
}
k.Component;
var io = `get`,
    ao = `application/x-www-form-urlencoded`;

function oo(e) {
    return typeof HTMLElement < `u` && e instanceof HTMLElement
}

function so(e) {
    return oo(e) && e.tagName.toLowerCase() === `button`
}

function co(e) {
    return oo(e) && e.tagName.toLowerCase() === `form`
}

function lo(e) {
    return oo(e) && e.tagName.toLowerCase() === `input`
}

function uo(e) {
    return !!(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey)
}

function fo(e, t) {
    return e.button === 0 && (!t || t === `_self`) && !uo(e)
}
var po = null;

function mo() {
    if (po === null) try {
        new FormData(document.createElement(`form`), 0), po = !1
    } catch {
        po = !0
    }
    return po
}
var ho = new Set([`application/x-www-form-urlencoded`, `multipart/form-data`, `text/plain`]);

function go(e) {
    return e != null && !ho.has(e) ? (pi(!1, `"${e}" is not a valid \`encType\` for \`<Form>\`/\`<fetcher.Form>\` and will default to "${ao}"`), null) : e
}

function _o(e, t) {
    let n, r, i, a, o;
    if (co(e)) {
        let o = e.getAttribute(`action`);
        r = o ? P(o, t) : null, n = e.getAttribute(`method`) || io, i = go(e.getAttribute(`enctype`)) || ao, a = new FormData(e)
    } else if (so(e) || lo(e) && (e.type === `submit` || e.type === `image`)) {
        let o = e.form;
        if (o == null) throw Error(`Cannot submit a <button> or <input type="submit"> without a <form>`);
        let s = e.getAttribute(`formaction`) || o.getAttribute(`action`);
        if (r = s ? P(s, t) : null, n = e.getAttribute(`formmethod`) || o.getAttribute(`method`) || io, i = go(e.getAttribute(`formenctype`)) || go(o.getAttribute(`enctype`)) || ao, a = new FormData(o, e), !mo()) {
            let {
                name: t,
                type: n,
                value: r
            } = e;
            if (n === `image`) {
                let e = t ? `${t}.` : ``;
                a.append(`${e}x`, `0`), a.append(`${e}y`, `0`)
            } else t && a.append(t, r)
        }
    } else if (oo(e)) throw Error(`Cannot submit element that is not <form>, <button>, or <input type="submit|image">`);
    else n = io, r = null, i = ao, o = e;
    return a && i === `text/plain` && (o = a, a = void 0), {
        action: r,
        method: n.toLowerCase(),
        encType: i,
        formData: a,
        body: o
    }
}
Object.getOwnPropertyNames(Object.prototype).sort().join(`\0`);

function vo(e, t) {
    if (e === !1 || e == null) throw Error(t)
}

function yo(e, t, n, r) {
    let i = typeof e == `string` ? new URL(e, typeof window > `u` ? `server://singlefetch/` : window.location.origin) : e;
    return i.pathname = n ? i.pathname.endsWith(`/`) ? `${i.pathname}_.${r}` : `${i.pathname}.${r}` : i.pathname === `/` ? `_root.${r}` : t && P(i.pathname, t) === `/` ? `${na(t)}/_root.${r}` : `${na(i.pathname)}.${r}`, i
}
async function bo(e, t) {
    if (e.id in t) return t[e.id];
    try {
        let n = await
        import (e.module);
        return t[e.id] = n, n
    } catch (t) {
        return console.error(`Error loading route module \`${e.module}\`, reloading page...`), console.error(t), window.__reactRouterContext && window.__reactRouterContext.isSpaMode, window.location.reload(), new Promise(() => {})
    }
}

function xo(e) {
    return e != null && typeof e.page == `string`
}

function So(e) {
    return e == null ? !1 : e.href == null ? e.rel === `preload` && typeof e.imageSrcSet == `string` && typeof e.imageSizes == `string` : typeof e.rel == `string` && typeof e.href == `string`
}
async function Co(e, t, n) {
    return Oo((await Promise.all(e.map(async e => {
        let r = t.routes[e.route.id];
        if (r) {
            let e = await bo(r, n);
            return e.links ? e.links() : []
        }
        return []
    }))).flat(1).filter(So).filter(e => e.rel === `stylesheet` || e.rel === `preload`).map(e => e.rel === `stylesheet` ? { ...e,
        rel: `prefetch`,
        as: `style`
    } : { ...e,
        rel: `prefetch`
    }))
}

function wo(e, t, n, r, i, a) {
    let o = (e, t) => !n[t] || e.route.id !== n[t].route.id,
        s = (e, t) => n[t].pathname !== e.pathname || n[t].route.path ?.endsWith(`*`) && n[t].params[`*`] !== e.params[`*`];
    return a === `assets` ? t.filter((e, t) => o(e, t) || s(e, t)) : a === `data` ? t.filter((t, a) => {
        let c = r.routes[t.route.id];
        if (!c || !c.hasLoader) return !1;
        if (o(t, a) || s(t, a)) return !0;
        if (t.route.shouldRevalidate) {
            let r = t.route.shouldRevalidate({
                currentUrl: new URL(i.pathname + i.search + i.hash, window.origin),
                currentParams: n[0] ?.params || {},
                nextUrl: new URL(e, window.origin),
                nextParams: t.params,
                defaultShouldRevalidate: !0
            });
            if (typeof r == `boolean`) return r
        }
        return !0
    }) : []
}

function To(e, t, {
    includeHydrateFallback: n
} = {}) {
    return Eo(e.map(e => {
        let r = t.routes[e.route.id];
        if (!r) return [];
        let i = [r.module];
        return r.clientActionModule && (i = i.concat(r.clientActionModule)), r.clientLoaderModule && (i = i.concat(r.clientLoaderModule)), n && r.hydrateFallbackModule && (i = i.concat(r.hydrateFallbackModule)), r.imports && (i = i.concat(r.imports)), i
    }).flat(1))
}

function Eo(e) {
    return [...new Set(e)]
}

function Do(e) {
    let t = {},
        n = Object.keys(e).sort();
    for (let r of n) t[r] = e[r];
    return t
}

function Oo(e, t) {
    let n = new Set,
        r = new Set(t);
    return e.reduce((e, i) => {
        if (t && !xo(i) && i.as === `script` && i.href && r.has(i.href)) return e;
        let a = JSON.stringify(Do(i));
        return n.has(a) || (n.add(a), e.push({
            key: a,
            link: i
        })), e
    }, [])
}

function ko() {
    let e = k.useContext(pa);
    return vo(e, `You must render this element inside a <DataRouterContext.Provider> element`), e
}

function Ao() {
    let e = k.useContext(ma);
    return vo(e, `You must render this element inside a <DataRouterStateContext.Provider> element`), e
}
var jo = k.createContext(void 0);
jo.displayName = `FrameworkContext`;

function Mo() {
    let e = k.useContext(jo);
    return vo(e, `You must render this element inside a <HydratedRouter> element`), e
}

function No(e, t) {
    let n = k.useContext(jo),
        [r, i] = k.useState(!1),
        [a, o] = k.useState(!1),
        {
            onFocus: s,
            onBlur: c,
            onMouseEnter: l,
            onMouseLeave: u,
            onTouchStart: d
        } = t,
        f = k.useRef(null);
    k.useEffect(() => {
        if (e === `render` && o(!0), e === `viewport`) {
            let e = new IntersectionObserver(e => {
                e.forEach(e => {
                    o(e.isIntersecting)
                })
            }, {
                threshold: .5
            });
            return f.current && e.observe(f.current), () => {
                e.disconnect()
            }
        }
    }, [e]), k.useEffect(() => {
        if (r) {
            let e = setTimeout(() => {
                o(!0)
            }, 100);
            return () => {
                clearTimeout(e)
            }
        }
    }, [r]);
    let p = () => {
            i(!0)
        },
        m = () => {
            i(!1), o(!1)
        };
    return n ? e === `intent` ? [a, f, {
        onFocus: Po(s, p),
        onBlur: Po(c, m),
        onMouseEnter: Po(l, p),
        onMouseLeave: Po(u, m),
        onTouchStart: Po(d, p)
    }] : [a, f, {}] : [!1, f, {}]
}

function Po(e, t) {
    return n => {
        e && e(n), n.defaultPrevented || t(n)
    }
}

function Fo({
    page: e,
    ...t
}) {
    let n = ga(),
        {
            nonce: r
        } = Mo(),
        {
            router: i
        } = ko(),
        a = k.useMemo(() => Di(i.routes, e, i.basename), [i.routes, e, i.basename]);
    return a ? (t.nonce == null && r && (t = { ...t,
        nonce: r
    }), n ? k.createElement(Lo, {
        page: e,
        matches: a,
        ...t
    }) : k.createElement(Ro, {
        page: e,
        matches: a,
        ...t
    })) : null
}

function Io(e) {
    let {
        manifest: t,
        routeModules: n
    } = Mo(), [r, i] = k.useState([]);
    return k.useEffect(() => {
        let r = !1;
        return Co(e, t, n).then(e => {
            r || i(e)
        }), () => {
            r = !0
        }
    }, [e, t, n]), r
}

function Lo({
    page: e,
    matches: t,
    ...n
}) {
    let r = ja(),
        {
            future: i
        } = Mo(),
        {
            basename: a
        } = ko(),
        o = k.useMemo(() => {
            if (e === r.pathname + r.search + r.hash) return [];
            let n = yo(e, a, i.v8_trailingSlashAwareDataRequests, `rsc`),
                o = !1,
                s = [];
            for (let e of t) typeof e.route.shouldRevalidate == `function` ? o = !0 : s.push(e.route.id);
            return o && s.length > 0 && n.searchParams.set(`_routes`, s.join(`,`)), [n.pathname + n.search]
        }, [a, i.v8_trailingSlashAwareDataRequests, e, r, t]);
    return k.createElement(k.Fragment, null, o.map(e => k.createElement(`link`, {
        key: e,
        rel: `prefetch`,
        as: `fetch`,
        href: e,
        ...n
    })))
}

function Ro({
    page: e,
    matches: t,
    ...n
}) {
    let r = ja(),
        {
            future: i,
            manifest: a,
            routeModules: o
        } = Mo(),
        {
            basename: s
        } = ko(),
        {
            loaderData: c,
            matches: l
        } = Ao(),
        u = k.useMemo(() => wo(e, t, l, a, r, `data`), [e, t, l, a, r]),
        d = k.useMemo(() => wo(e, t, l, a, r, `assets`), [e, t, l, a, r]),
        f = k.useMemo(() => {
            if (e === r.pathname + r.search + r.hash) return [];
            let n = new Set,
                l = !1;
            if (t.forEach(e => {
                    let t = a.routes[e.route.id];
                    t && t.hasLoader && (!u.some(t => t.route.id === e.route.id) && e.route.id in c && o[e.route.id] ?.shouldRevalidate || t.hasClientLoader ? l = !0 : n.add(e.route.id))
                }), n.size === 0) return [];
            let d = yo(e, s, i.v8_trailingSlashAwareDataRequests, `data`);
            return l && n.size > 0 && d.searchParams.set(`_routes`, t.filter(e => n.has(e.route.id)).map(e => e.route.id).join(`,`)), [d.pathname + d.search]
        }, [s, i.v8_trailingSlashAwareDataRequests, c, r, a, u, t, e, o]),
        p = k.useMemo(() => To(d, a), [d, a]),
        m = Io(d);
    return k.createElement(k.Fragment, null, f.map(e => k.createElement(`link`, {
        key: e,
        rel: `prefetch`,
        as: `fetch`,
        href: e,
        ...n
    })), p.map(e => k.createElement(`link`, {
        key: e,
        rel: `modulepreload`,
        href: e,
        ...n
    })), m.map(({
        key: e,
        link: t
    }) => k.createElement(`link`, {
        key: e,
        nonce: n.nonce,
        ...t,
        crossOrigin: t.crossOrigin ?? n.crossOrigin
    })))
}

function zo(...e) {
    return t => {
        e.forEach(e => {
            typeof e == `function` ? e(t) : e != null && (e.current = t)
        })
    }
}
k.Component;
var Bo = typeof window < `u` && window.document !== void 0 && window.document.createElement !== void 0;
try {
    Bo && (window.__reactRouterVersion = `7.18.7`)
} catch {}

function Vo({
    basename: e,
    children: t,
    useTransitions: n,
    window: r
}) {
    let i = k.useRef();
    i.current ??= fi({
        window: r,
        v5Compat: !0
    });
    let a = i.current,
        [o, s] = k.useState({
            action: a.action,
            location: a.location
        }),
        c = k.useCallback(e => {
            n === !1 ? s(e) : k.startTransition(() => s(e))
        }, [n]);
    return k.useLayoutEffect(() => a.listen(c), [a, c]), k.createElement(ro, {
        basename: e,
        children: t,
        location: o.location,
        navigationType: o.action,
        navigator: a,
        useTransitions: n
    })
}
var Ho = k.forwardRef(function({
    onClick: e,
    discover: t = `render`,
    prefetch: n = `none`,
    relative: r,
    reloadDocument: i,
    replace: a,
    mask: o,
    state: s,
    target: c,
    to: l,
    preventScrollReset: u,
    viewTransition: d,
    defaultShouldRevalidate: f,
    ...p
}, m) {
    let {
        basename: h,
        navigator: g,
        useTransitions: _
    } = k.useContext(ba), v = typeof l == `string` && si.test(l), y = I(l, h);
    l = y.to;
    let b = ka(l, {
            relative: r
        }),
        ee = ja(),
        x = null;
    if (o) {
        let e = $i(o, [], ee.mask ? ee.mask.pathname : `/`, !0);
        h !== `/` && (e.pathname = e.pathname === `/` ? h : ta([h, e.pathname])), x = g.createHref(e)
    }
    let [S, C, w] = No(n, p), T = L(l, {
        replace: a,
        mask: o,
        state: s,
        target: c,
        preventScrollReset: u,
        relative: r,
        viewTransition: d,
        defaultShouldRevalidate: f,
        useTransitions: _
    });

    function te(t) {
        e && e(t), t.defaultPrevented || T(t)
    }
    let ne = !(y.isExternal || i),
        re = (ne ? x : void 0) || y.absoluteURL || b;
    Ti(re);
    let ie = k.createElement(`a`, { ...p,
        ...w,
        href: re,
        onClick: ne ? te : e,
        ref: zo(m, C),
        target: c,
        "data-discover": !v && t === `render` ? `true` : void 0
    });
    return S && !v ? k.createElement(k.Fragment, null, ie, k.createElement(Fo, {
        page: b
    })) : ie
});
Ho.displayName = `Link`;
var Uo = k.forwardRef(function({
    "aria-current": e = `page`,
    caseSensitive: t = !1,
    className: n = ``,
    end: r = !1,
    style: i,
    to: a,
    viewTransition: o,
    children: s,
    ...c
}, l) {
    let u = Ia(a, {
            relative: c.relative
        }),
        d = ja(),
        f = k.useContext(ma),
        {
            navigator: p,
            basename: m
        } = k.useContext(ba),
        h = f != null && Xo(u) && o === !0,
        g = p.encodeLocation ? p.encodeLocation(u).pathname : u.pathname,
        _ = d.pathname,
        v = f && f.navigation && f.navigation.location ? f.navigation.location.pathname : null;
    t || (_ = _.toLowerCase(), v = v ? v.toLowerCase() : null, g = g.toLowerCase()), v && m && (v = P(v, m) || v);
    let y = g !== `/` && g.endsWith(`/`) ? g.length - 1 : g.length,
        b = _ === g || !r && _.startsWith(g) && _.charAt(y) === `/`,
        ee = v != null && (v === g || !r && v.startsWith(g) && v.charAt(g.length) === `/`),
        x = {
            isActive: b,
            isPending: ee,
            isTransitioning: h
        },
        S = b ? e : void 0,
        C;
    C = typeof n == `function` ? n(x) : [n, b ? `active` : null, ee ? `pending` : null, h ? `transitioning` : null].filter(Boolean).join(` `);
    let w = typeof i == `function` ? i(x) : i;
    return k.createElement(Ho, { ...c,
        "aria-current": S,
        className: C,
        ref: l,
        style: w,
        to: a,
        viewTransition: o
    }, typeof s == `function` ? s(x) : s)
});
Uo.displayName = `NavLink`;
var Wo = k.forwardRef(({
    discover: e = `render`,
    fetcherKey: t,
    navigate: n,
    reloadDocument: r,
    replace: i,
    state: a,
    method: o = io,
    action: s,
    onSubmit: c,
    relative: l,
    preventScrollReset: u,
    viewTransition: d,
    defaultShouldRevalidate: f,
    ...p
}, m) => {
    let {
        useTransitions: h
    } = k.useContext(ba), g = Jo(), _ = Yo(s, {
        relative: l
    }), v = o.toLowerCase() === `get` ? `get` : `post`, y = typeof s == `string` && si.test(s);
    return k.createElement(`form`, {
        ref: m,
        method: v,
        action: _,
        onSubmit: r ? c : e => {
            if (c && c(e), e.defaultPrevented) return;
            e.preventDefault();
            let r = e.nativeEvent.submitter,
                s = r ?.getAttribute(`formmethod`) || o,
                p = () => g(r || e.currentTarget, {
                    fetcherKey: t,
                    method: s,
                    navigate: n,
                    replace: i,
                    state: a,
                    relative: l,
                    preventScrollReset: u,
                    viewTransition: d,
                    defaultShouldRevalidate: f
                });
            h && n !== !1 ? k.startTransition(() => p()) : p()
        },
        ...p,
        "data-discover": !y && e === `render` ? `true` : void 0
    })
});
Wo.displayName = `Form`;

function Go(e) {
    return `${e} must be used within a data router.  See https://reactrouter.com/en/main/routers/picking-a-router.`
}

function Ko(e) {
    let t = k.useContext(pa);
    return N(t, Go(e)), t
}

function L(e, {
    target: t,
    replace: n,
    mask: r,
    state: i,
    preventScrollReset: a,
    relative: o,
    viewTransition: s,
    defaultShouldRevalidate: c,
    useTransitions: l
} = {}) {
    let u = Pa(),
        d = ja(),
        f = Ia(e, {
            relative: o
        });
    return k.useCallback(p => {
        if (fo(p, t)) {
            p.preventDefault();
            let t = n === void 0 ? _i(d) === _i(f) : n,
                m = () => u(e, {
                    replace: t,
                    mask: r,
                    state: i,
                    preventScrollReset: a,
                    relative: o,
                    viewTransition: s,
                    defaultShouldRevalidate: c
                });
            l ? k.startTransition(() => m()) : m()
        }
    }, [d, u, f, n, r, i, t, e, a, o, s, c, l])
}
var R = 0,
    qo = () => `__${String(++R)}__`;

function Jo() {
    let {
        router: e
    } = Ko(`useSubmit`), {
        basename: t
    } = k.useContext(ba), n = Za(), r = e.fetch, i = e.navigate;
    return k.useCallback(async (e, a = {}) => {
        let {
            action: o,
            method: s,
            encType: c,
            formData: l,
            body: u
        } = _o(e, t);
        if (a.navigate === !1) {
            let e = a.fetcherKey || qo();
            await r(e, n, a.action || o, {
                defaultShouldRevalidate: a.defaultShouldRevalidate,
                preventScrollReset: a.preventScrollReset,
                formData: l,
                body: u,
                formMethod: a.method || s,
                formEncType: a.encType || c,
                flushSync: a.flushSync
            })
        } else await i(a.action || o, {
            defaultShouldRevalidate: a.defaultShouldRevalidate,
            preventScrollReset: a.preventScrollReset,
            formData: l,
            body: u,
            formMethod: a.method || s,
            formEncType: a.encType || c,
            replace: a.replace,
            state: a.state,
            fromRouteId: n,
            flushSync: a.flushSync,
            viewTransition: a.viewTransition
        })
    }, [r, i, t, n])
}

function Yo(e, {
    relative: t
} = {}) {
    let {
        basename: n
    } = k.useContext(ba), r = k.useContext(Sa);
    N(r, `useFormAction must be used inside a RouteContext`);
    let [i] = r.matches.slice(-1), a = { ...Ia(e || `.`, {
            relative: t
        })
    }, o = ja();
    if (e == null) {
        a.search = o.search;
        let e = new URLSearchParams(a.search),
            t = e.getAll(`index`);
        if (t.some(e => e === ``)) {
            e.delete(`index`), t.filter(e => e).forEach(t => e.append(`index`, t));
            let n = e.toString();
            a.search = n ? `?${n}` : ``
        }
    }(!e || e === `.`) && i.route.index && (a.search = a.search ? a.search.replace(/^\?/, `?index&`) : `?index`), n !== `/` && (a.pathname = a.pathname === `/` ? n : ta([n, a.pathname]));
    let s = _i(a);
    return Ti(s), s
}

function Xo(e, {
    relative: t
} = {}) {
    let n = k.useContext(_a);
    N(n != null, "`useViewTransitionState` must be used within `react-router-dom`'s `RouterProvider`.  Did you accidentally import `RouterProvider` from `react-router`?");
    let {
        basename: r
    } = Ko(`useViewTransitionState`), i = Ia(e, {
        relative: t
    });
    if (!n.isTransitioning) return !1;
    let a = P(n.currentLocation.pathname, r) || n.currentLocation.pathname,
        o = P(n.nextLocation.pathname, r) || n.nextLocation.pathname;
    return Wi(i.pathname, o) != null || Wi(i.pathname, a) != null
}

function Zo() {
    let e = ja();
    return (0, A.jsxs)(`div`, {
        className: `relative flex flex-col items-center justify-center h-screen text-center px-4`,
        children: [(0, A.jsx)(`h1`, {
            className: `absolute bottom-0 text-9xl md:text-[12rem] font-black text-gray-50 select-none pointer-events-none z-0`,
            children: `404`
        }), (0, A.jsxs)(`div`, {
            className: `relative z-10`,
            children: [(0, A.jsx)(`h1`, {
                className: `text-xl md:text-2xl font-semibold mt-6`,
                children: `This page has not been generated`
            }), (0, A.jsx)(`p`, {
                className: `mt-2 text-base text-gray-400 font-mono`,
                children: e.pathname
            }), (0, A.jsx)(`p`, {
                className: `mt-4 text-lg md:text-xl text-gray-500`,
                children: `Tell me more about this page, so I can generate it`
            })]
        })]
    })
}
var Qo = !1;

function $o() {
    if (Qo) return;
    Qo = !0;
    let e = matchMedia(`(prefers-reduced-motion: reduce)`).matches,
        t = matchMedia(`(pointer: fine)`).matches,
        n = .1,
        r = .035,
        i = [...document.querySelectorAll(`.chapter`)];
    if (!i.length) return;
    if (e) {
        i.forEach(e => e.classList.add(`is-static`));
        return
    }
    document.querySelectorAll(`.beat :is(h1, h2)[data-split="lines"]`).forEach(e => {
        e.innerHTML = e.innerHTML.split(/<br\s*\/?>/i).map(e => e.trim()).filter(Boolean).map(e => `<span class="line"><span class="line-in">${e}</span></span>`).join(``)
    });
    let a = e => Math.min(1, Math.max(0, e)),
        o = e => 1 - (1 - e) ** 3,
        s = i.map(e => {
            let t = [...e.querySelectorAll(`.beat`)].map(e => ({
                el: e,
                from: parseFloat(e.dataset.from || `0`) || 0,
                to: e.dataset.to ? parseFloat(e.dataset.to) : 1,
                parts: [...e.children].filter(e => !e.classList.contains(`chips`)),
                lines: [...e.querySelectorAll(`.line-in`)],
                chips: [...e.querySelectorAll(`.chips li`)]
            }));
            return {
                el: e,
                beats: t,
                stage: e.querySelector(`.stage`),
                src: e.dataset.video,
                dur: parseFloat(e.dataset.duration || ``) || t.length * 5,
                video: null,
                playing: !1,
                held: !1,
                wait: !!e.dataset.video,
                clock: 0,
                armed: !1
            }
        }),
        c = new Promise(e => {
            let t = document.querySelector(`.chapter .plate`);
            !t || t.complete ? e() : (t.addEventListener(`load`, () => e(), {
                once: !0
            }), t.addEventListener(`error`, () => e(), {
                once: !0
            }), setTimeout(e, 800))
        });

    function l(e) {
        let t = e.stage.querySelector(`.plate`);
        return t && t.getAttribute(`src`) ? t.getAttribute(`src`) : e.el.dataset.poster || ``
    }

    function u(e) {
        let t = e.video;
        if (!t) return;
        let n = t.play();
        !n || !n.then ? e.playing = !0 : n.then(() => {
            e.playing = !0, e.wait ? e.wait = !1 : Number.isFinite(t.duration) && t.duration > 0 && Math.abs(e.clock * t.duration - t.currentTime) > 1.5 && (t.currentTime = e.clock * t.duration), e.held && t.pause()
        }).catch(() => {
            if (e.playing = !1, e.wait = !1, e.armed) return;
            e.armed = !0;
            let t = () => u(e);
            addEventListener(`pointerdown`, t, {
                once: !0,
                passive: !0
            }), addEventListener(`touchstart`, t, {
                once: !0,
                passive: !0
            })
        })
    }
    async function d(e) {
        if (!e || e.video || (await c, e.video || !e.el.isConnected)) return;
        let t = document.createElement(`video`);
        t.muted = !0, t.playsInline = !0, t.autoplay = !0, t.loop = !0, t.preload = `auto`, t.disablePictureInPicture = !0, t.tabIndex = -1, t.setAttribute(`aria-hidden`, `true`);
        let n = l(e);
        n && (t.poster = n), t.src = e.src, setTimeout(() => {
            e.wait = !1
        }, 5e3), t.addEventListener(`loadedmetadata`, () => {
            Number.isFinite(t.duration) && t.duration > 0 && (e.dur = t.duration)
        }, {
            once: !0
        }), t.addEventListener(`loadeddata`, () => e.stage.classList.add(`is-live`), {
            once: !0
        }), t.addEventListener(`playing`, () => { e.playing = !0, e.wait = !1 }), t.addEventListener(`pause`, () => { e.playing = !1 }), e.stage.insertBefore(t, e.stage.querySelector(`.veil`)), e.video = t, u(e)
    }

    function f(e) {
        e && e.video && (e.stage.classList.remove(`is-live`), e.playing = !1, e.video.pause(), e.video.removeAttribute(`src`), e.video.load(), e.video.remove(), e.video = null)
    }
    let p = e => s.find(t => t.el === e),
        m = new IntersectionObserver(e => e.forEach(e => e.isIntersecting && d(p(e.target))), {
            rootMargin: `200px`
        }),
        h = new IntersectionObserver(e => e.forEach(e => !e.isIntersecting && f(p(e.target))), {
            rootMargin: `260%`
        });
    s.forEach(e => {
        m.observe(e.el), h.observe(e.el)
    });

    function g(e, t) {
        let n = e.video;
        return e.playing && n && Number.isFinite(n.duration) && n.duration > 0 ? (e.clock = a(n.currentTime / n.duration), e.clock) : (!e.held && !e.wait && (e.clock = (e.clock + t / Math.max(1, e.dur)) % 1), e.clock)
    }

    function _(e, t, n) {
        e.style.setProperty(`--o`, t.toFixed(3)), e.style.setProperty(`--o-inv`, (1 - t).toFixed(3)), e.style.setProperty(`--dir`, n ? `1` : `-1`)
    }

    function v(e, t, i, s) {
        let c = a((t - i * r) / n),
            l = a((1 - t - (s - 1 - i) * r) / n);
        _(e, o(Math.min(c, l)), l < 1)
    }

    function y(e, t) {
        e.beats.forEach(e => {
            let n = e.to - e.from,
                r = n > 0 ? (t - e.from) / n : 0,
                i = r >= 0 && r < 1;
            e.el.style.setProperty(`--local`, a(r).toFixed(3)), i ? (e.parts.forEach((t, n) => v(t, r, n, e.parts.length)), e.lines.forEach((t, n) => v(t, r, n * .8, e.lines.length * .8)), e.chips.forEach((t, n) => v(t, r, 2 + n, 2 + e.chips.length))) : [...e.parts, ...e.lines, ...e.chips].forEach(e => _(e, 0, r > 1)), e.el.classList.toggle(`is-on`, i), e.el.classList.toggle(`is-leaving`, i && 1 - r < .24000000000000002)
        })
    }

    function b(e, t) {
        if (e.held === t) return;
        e.held = t;
        let n = e.video;
        n && e.playing && (t ? n.pause() : n.play().catch(() => {}))
    }



    function ee(e) {
        if (!e) return;
        let {
            top: t
        } = e.el.getBoundingClientRect();
        e.el.style.setProperty(`--exit`, a(-t / Math.max(1, innerHeight)).toFixed(3))
    }
    addEventListener(`scroll`, () => document.documentElement.style.setProperty(`--cue`, `0`), {
        once: !0,
        passive: !0
    });
    let x = 0,
        S = 0,
        C = new Set;

    function w(e) {
        let t = S ? Math.min(.1, (e - S) / 1e3) : 0;
        S = e, s.forEach(e => {
            ee(e), y(e, g(e, t))
        }), x = requestAnimationFrame(w)
    }
    let T = new IntersectionObserver(e => {
        e.forEach(e => {
            e.isIntersecting ? C.add(e.target) : (C.delete(e.target), ee(p(e.target)))
        }), C.size && !x && (S = 0, x = requestAnimationFrame(w)), !C.size && x && (cancelAnimationFrame(x), x = 0)
    });
    if (s.forEach(e => T.observe(e.el)), t) {
        let e = document.documentElement,
            t = .08,
            n = 0,
            r = 0,
            i = 0,
            a = 0,
            o = 0,
            s = () => {
                i += (n - i) * t, a += (r - a) * t, e.style.setProperty(`--mx`, i.toFixed(3)), e.style.setProperty(`--my`, a.toFixed(3)), o = Math.abs(n - i) + Math.abs(r - a) > .002 ? requestAnimationFrame(s) : 0
            },
            c = (e, t) => {
                n = e, r = t, o ||= requestAnimationFrame(s)
            };
        addEventListener(`pointermove`, e => c(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), {
            passive: !0
        }), document.addEventListener(`mouseleave`, () => c(0, 0))
    }
}
var es = !1;

function z() {
    if (es) return;
    es = !0;
    let e = document.querySelector(`.nav`);
    if (e) {
        let t = () => e.classList.toggle(`is-solid`, scrollY > 24);
        addEventListener(`scroll`, t, {
            passive: !0
        }), t()
    }
    if (matchMedia(`(prefers-reduced-motion: reduce)`).matches) return;
    let t = new IntersectionObserver(e => e.forEach(e => {
        e.isIntersecting && (e.target.classList.add(`is-in`), t.unobserve(e.target))
    }), {
        rootMargin: `0px 0px -12% 0px`
    });
    document.querySelectorAll(`[data-reveal]`).forEach(e => {
        let n = [...e.parentElement ?.children || []].filter(e => e.hasAttribute(`data-reveal`));
        e.style.setProperty(`--i`, String(n.indexOf(e))), t.observe(e)
    });
    let n = [...document.querySelectorAll(`[data-parallax]`)],
        r = 0,
        i = () => {
            r = 0;
            let e = innerHeight;
            n.forEach(t => {
                let n = t.getBoundingClientRect();
                if (n.bottom < -e || n.top > 2 * e) return;
                let r = (n.top + n.height / 2 - e / 2) / e,
                    i = parseFloat(t.dataset.parallax || `.32`);
                t.classList.contains(`panel-bg`) && innerWidth < 780 && (i = Math.min(i, .22)), t.style.setProperty(`--py`, `${(r*-i*e).toFixed(1)}px`)
            })
        },
        a = e => {
            let t = e.naturalWidth || e.videoWidth,
                n = e.naturalHeight || e.videoHeight;
            if (!t || !n) return;
            let r = e.getBoundingClientRect();
            if (!r.width || !r.height) return;
            let i = Math.max(r.width / t, r.height / n),
                a = i <= 1.15 ? 0 : Math.min(1.6, Math.max(.4, (i - 1) * 1.2));
            e.style.setProperty(`--soften`, `${a.toFixed(2)}px`)
        },
        o = `.stage video, .plate, .panel-bg`,
        s = () => document.querySelectorAll(o).forEach(a);
    document.addEventListener(`load`, e => {
        e.target.matches && e.target.matches(o) && a(e.target)
    }, !0), document.addEventListener(`loadedmetadata`, e => {
        e.target.matches && e.target.matches(o) && a(e.target)
    }, !0), addEventListener(`resize`, s), s();
    let c = [...document.querySelectorAll(`[data-words]`)].map(e => {
            let t = e => {
                [...e.childNodes].forEach(e => {
                    if (e.nodeType === 3) {
                        let t = document.createDocumentFragment();
                        (e.textContent || ``).split(/(\s+)/).forEach(e => {
                            if (!e) return;
                            if (/^\s+$/.test(e)) {
                                t.appendChild(document.createTextNode(e));
                                return
                            }
                            let n = document.createElement(`span`);
                            n.className = `w`, n.textContent = e, t.appendChild(n)
                        }), e.replaceWith(t)
                    } else e.nodeType === 1 && t(e)
                })
            };
            return t(e), {
                section: e.closest(`section`) || e,
                words: [...e.querySelectorAll(`.w`)]
            }
        }),
        l = () => {
            let e = innerHeight;
            c.forEach(t => {
                let n = t.section.getBoundingClientRect();
                if (n.bottom < 0 || n.top > e) return;
                let r = Math.min(1, Math.max(0, (e * .8 - n.top) / (n.height + e * .45))),
                    i = t.words.length;
                t.words.forEach((e, t) => e.style.setProperty(`--lit`, r * (i + 1) > t + 1 ? `1` : `0`))
            })
        };
    addEventListener(`scroll`, () => requestAnimationFrame(l), {
        passive: !0
    }), l(), addEventListener(`scroll`, () => {
        r ||= requestAnimationFrame(i)
    }, {
        passive: !0
    }), addEventListener(`resize`, i), i()
}
var ts = [{
    href: `#servicos`,
    label: `Serviços`
}, {
    href: `#projetos`,
    label: `Projetos`
}, {
    href: `#galeria`,
    label: `Galeria`
}, {
    href: `#depoimentos`,
    label: `Depoimentos`
}, {
    href: `#faq`,
    label: `Dúvidas`
}];

function ns() {
    let [e, t] = (0, k.useState)(!1);
    return (0, A.jsxs)(`header`, {
        className: `nav`,
        children: [(0, A.jsxs)(`nav`, {
            className: `flex items-center justify-between px-4 md:px-[clamp(24px,8vw,160px)] h-16 md:h-20`,
            children: [(0, A.jsxs)(`a`, {
                href: `#top`,
                className: `flex items-center gap-2 no-underline text-[var(--text)]`,
                children: [(0, A.jsx)(`span`, {
                    className: `w-9 h-9 rounded-full flex items-center justify-center bg-[var(--accent)] text-[var(--bg)]`,
                    children: (0, A.jsx)(`i`, {
                        className: `ri-home-4-line text-lg`
                    })
                }), (0, A.jsxs)(`span`, {
                    className: `font-semibold tracking-tight text-[17px]`,
                    children: [`Casa Nova `, (0, A.jsx)(`em`, {
                        className: `font-normal not-italic text-[var(--accent2)]`,
                        children: `Reformas`
                    })]
                })]
            }), (0, A.jsxs)(`div`, {
                className: `hidden md:flex items-center gap-8`,
                children: [ts.map(e => (0, A.jsx)(`a`, {
                    href: e.href,
                    className: `nav-link`,
                    children: e.label
                }, e.href)), (0, A.jsxs)(`a`, {
                    href: `#contato`,
                    className: `cta !mt-0 !py-2.5 !text-sm`,
                    children: [`Pedir orçamento `, (0, A.jsx)(`i`, {
                        className: `ri-arrow-right-line`
                    })]
                })]
            }), (0, A.jsx)(`button`, {
                type: `button`,
                "aria-label": `Abrir menu`,
                onClick: () => t(!e),
                className: `md:hidden w-10 h-10 flex items-center justify-center text-[var(--text)] bg-transparent border-0`,
                children: (0, A.jsx)(`i`, {
                    className: e ? `ri-close-line text-2xl` : `ri-menu-line text-2xl`
                })
            })]
        }), e && (0, A.jsxs)(`div`, {
            className: `md:hidden flex flex-col gap-4 px-4 pb-6 pt-2 bg-[var(--bg)]`,
            children: [ts.map(e => (0, A.jsx)(`a`, {
                href: e.href,
                onClick: () => t(!1),
                className: `nav-link w-fit`,
                children: e.label
            }, e.href)), (0, A.jsxs)(`a`, {
                href: `#contato`,
                onClick: () => t(!1),
                className: `cta`,
                children: [`Pedir orçamento `, (0, A.jsx)(`i`, {
                    className: `ri-arrow-right-line`
                })]
            })]
        })]
    })
}

function rs() {
    return (0, A.jsx)(`section`, {
        className: `chapter`,
        id: `top`,
        "data-video": `assets/obra.mp4`,
        "data-duration": `14`,
        "data-poster": `assets/hero-casal.jpg`,
        "data-label": `Abertura`,
        children: (0, A.jsxs)(`div`, {
            className: `stage`,
            children: [(0, A.jsx)(`img`, {
                className: `plate`,
                src: `assets/hero-casal.jpg`,
                width: 1920,
                height: 1080,
                fetchPriority: `high`,
                decoding: `async`,
                alt: `Casal da equipe Casa Nova Reformas sorri em um cômodo descascado e iluminado pelo sol, pronto para começar a reforma`
            }), (0, A.jsx)(`div`, {
                className: `veil`,
                "aria-hidden": `true`
            }), (0, A.jsx)(`div`, {
                className: `veil veil-light`,
                "aria-hidden": `true`
            }), (0, A.jsxs)(`div`, {
                className: `beat`,
                "data-from": `0`,
                "data-to": `.714`,
                "data-pos": `left`,
                "data-depth": `soft`,
                "data-tone": `dark`,
                "data-motion": `track`,
                id: `abertura`,
                children: [(0, A.jsx)(`p`, {
                    className: `stamp`,
                    children: `01 · Casa Nova Reformas`
                }), (0, A.jsx)(`h1`, {
                    "data-split": `lines`,
                    dangerouslySetInnerHTML: {
                        __html: `Sua casa,<br>refeita com<br><em class="accent">cuidado</em>.`
                    }
                }), (0, A.jsx)(`p`, {
                    className: `sub`,
                    children: `Consertos e reformas de casas e apartamentos, da parede descascada ao piso novo.`
                }), (0, A.jsxs)(`ul`, {
                    className: `chips`,
                    "data-side": `right`,
                    children: [(0, A.jsx)(`li`, {
                        children: `Equipe própria`
                    }), (0, A.jsx)(`li`, {
                        children: `Obra limpa`
                    }), (0, A.jsx)(`li`, {
                        children: `Garantia de 2 anos`
                    })]
                })]
            }), (0, A.jsxs)(`div`, {
                className: `beat`,
                "data-from": `.714`,
                "data-to": `1`,
                "data-pos": `left`,
                "data-depth": `soft`,
                "data-tone": `light`,
                "data-motion": `rise`,
                id: `entrega`,
                children: [(0, A.jsx)(`p`, {
                    className: `stamp`,
                    children: `02 · Entrega`
                }), (0, A.jsx)(`h2`, {
                    "data-split": `lines`,
                    dangerouslySetInnerHTML: {
                        __html: `Do pó ao<br><em class="accent">lar</em> pronto.`
                    }
                }), (0, A.jsxs)(`a`, {
                    className: `cta`,
                    href: `#contato`,
                    children: [`Pedir orçamento `, (0, A.jsx)(`i`, {
                        className: `ri-arrow-right-line`
                    })]
                })]
            }), (0, A.jsx)(`div`, {
                className: `scroll-cue`,
                "aria-hidden": `true`,
                children: (0, A.jsx)(`span`, {})
            })]
        })
    })
}
var is = [{
        title: `Reforma completa`,
        text: `Casas e apartamentos do contrapiso ao acabamento, com projeto, cronograma e uma única equipe responsável do início ao fim.`
    }, {
        title: `Gesso e alvenaria`,
        text: `Paredes refeitas, forros, sancas e drywall. Corrigimos trincas e infiltrações antes de qualquer acabamento.`
    }, {
        title: `Pisos e revestimentos`,
        text: `Porcelanato, vinílico, madeira e lixamento de tacos. Nivelamento preciso para o piso durar décadas.`
    }, {
        title: `Elétrica, hidráulica e pintura`,
        text: `Consertos rápidos e instalações novas, com eletricista e encanador da casa, além de pintura com proteção total dos móveis.`
    }],
    as = [{
        id: `p1`,
        title: `Apartamento Vila Mariana`,
        type: `Reforma completa · 78 m²`,
        time: `9 semanas`,
        img: `assets/projeto-sala.jpg`,
        desc: `Retiramos revestimentos antigos, refizemos toda a parte elétrica e entregamos sala integrada com piso de carvalho e paredes em massa corrida.`
    }, {
        id: `p2`,
        title: `Cozinha Pinheiros`,
        type: `Cozinha · 14 m²`,
        time: `4 semanas`,
        img: `assets/projeto-cozinha.jpg`,
        desc: `Nova hidráulica, bancada em pedra natural, revestimento artesanal e marcenaria sob medida em verde sálvia.`
    }, {
        id: `p3`,
        title: `Banheiro Moema`,
        type: `Banheiro · 6 m²`,
        time: `3 semanas`,
        img: `assets/projeto-banheiro.jpg`,
        desc: `Impermeabilização refeita, box em vidro sem perfil, microcimento e iluminação embutida.`
    }],
    os = [{
        name: `Mariana e Paulo`,
        place: `Apartamento em Perdizes`,
        text: `Entregaram uma semana antes do prazo e deixaram tudo limpo. A gente acompanhou cada etapa pelo celular.`
    }, {
        name: `Ricardo Almeida`,
        place: `Casa em Santo Amaro`,
        text: `Orçamento detalhado, sem surpresas no final. Foi a primeira reforma da minha vida que não virou dor de cabeça.`
    }, {
        name: `Helena Costa`,
        place: `Cozinha em Pinheiros`,
        text: `O cuidado com os acabamentos é impressionante. Proteção nos móveis, horário respeitado, equipe educada.`
    }],
    ss = [{
        type: `video`,
        src: `assets/obra.mp4`,
        poster: `assets/hero-casal.jpg`,
        label: `Da demolição ao acabamento`
    }, {
        type: `image`,
        src: `assets/galeria-massa.jpg`,
        label: `Massa corrida`
    }, {
        type: `image`,
        src: `assets/galeria-piso.jpg`,
        label: `Lixamento de piso`
    }, {
        type: `image`,
        src: `assets/galeria-pintura.jpg`,
        label: `Pintura`
    }, {
        type: `image`,
        src: `assets/galeria-quarto.jpg`,
        label: `Quarto entregue`
    }, {
        type: `image`,
        src: `assets/galeria-revestimento.jpg`,
        label: `Revestimento`
    }],
    cs = [{
        q: `O orçamento é gratuito?`,
        a: `Sim. Fazemos a visita técnica e enviamos um orçamento detalhado por etapa em até 3 dias úteis, sem compromisso.`
    }, {
        q: `Vocês fazem pequenos consertos?`,
        a: `Fazemos. Trocas de tomadas, vazamentos, trincas e reparos de pintura entram na agenda de consertos rápidos, geralmente na mesma semana.`
    }, {
        q: `Quanto tempo dura uma reforma completa?`,
        a: `Um apartamento de 70 a 90 m² leva em média de 8 a 12 semanas. O cronograma é assinado junto com o contrato.`
    }, {
        q: `Preciso sair de casa durante a obra?`,
        a: `Depende do escopo. Em reformas por ambiente organizamos a obra para você continuar morando, com isolamento de poeira.`
    }, {
        q: `Há garantia dos serviços?`,
        a: `Todos os serviços têm garantia por escrito de 2 anos, e de 5 anos para impermeabilização.`
    }];

function ls() {
    return (0, A.jsxs)(A.Fragment, {
        children: [(0, A.jsxs)(`section`, {
            className: `panel manifesto`,
            id: `manifesto`,
            children: [(0, A.jsx)(`span`, {
                className: `panel-accent big-num`,
                "aria-hidden": `true`,
                "data-parallax": `0.55`,
                style: {
                    right: `6vw`,
                    top: `10%`
                },
                children: `02`
            }), (0, A.jsxs)(`p`, {
                className: `manifesto-text`,
                "data-words": !0,
                children: [`Acreditamos que reformar é `, (0, A.jsx)(`em`, {
                    className: `accent`,
                    children: `devolver`
                }), ` a casa a quem mora nela: no prazo, sem sujeira, sem surpresa no orçamento e com acabamento que dá `, (0, A.jsx)(`em`, {
                    className: `accent`,
                    children: `orgulho`
                }), `.`]
            })]
        }), (0, A.jsxs)(`section`, {
            className: `panel`,
            "data-side": `right`,
            id: `servicos`,
            children: [(0, A.jsx)(`img`, {
                className: `panel-bg`,
                "data-parallax": `0.32`,
                width: 2400,
                height: 1350,
                loading: `eager`,
                fetchPriority: `low`,
                decoding: `async`,
                alt: `Ferramentas de reforma sobre lona em cômodo vazio`,
                title: `Serviços de reforma Casa Nova`,
                src: `assets/servicos.jpg`
            }), (0, A.jsx)(`div`, {
                className: `panel-veil`
            }), (0, A.jsxs)(`div`, {
                className: `panel-copy panel-copy--list`,
                "data-parallax": `-0.08`,
                children: [(0, A.jsx)(`p`, {
                    className: `stamp`,
                    "data-reveal": !0,
                    children: `03 — Serviços`
                }), (0, A.jsxs)(`h2`, {
                    "data-reveal": !0,
                    children: [`Tudo que a obra `, (0, A.jsx)(`em`, {
                        className: `accent`,
                        children: `pede`
                    }), `.`]
                }), (0, A.jsx)(`ul`, {
                    className: `rule-list`,
                    children: is.map((e, t) => (0, A.jsxs)(`li`, {
                        "data-reveal": !0,
                        children: [(0, A.jsx)(`span`, {
                            className: `idx`,
                            children: String(t + 1).padStart(2, `0`)
                        }), (0, A.jsx)(`h3`, {
                            children: e.title
                        }), (0, A.jsx)(`p`, {
                            children: e.text
                        })]
                    }, e.title))
                })]
            })]
        }), (0, A.jsx)(`section`, {
            className: `numbers py-16 md:py-20 px-4 md:px-[clamp(24px,8vw,160px)]`,
            children: (0, A.jsx)(`div`, {
                className: `max-w-[1400px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8`,
                children: [{
                    n: `480`,
                    u: `+`,
                    c: `obras entregues em casas e apartamentos`
                }, {
                    n: `12`,
                    u: `anos`,
                    c: `de equipe própria, sem terceirizar`
                }, {
                    n: `96`,
                    u: `%`,
                    c: `das reformas entregues no prazo`
                }, {
                    n: `2`,
                    u: `anos`,
                    c: `de garantia escrita em todo serviço`
                }].map(e => (0, A.jsxs)(`div`, {
                    "data-reveal": !0,
                    children: [(0, A.jsxs)(`div`, {
                        className: `fig`,
                        children: [e.n, (0, A.jsxs)(`sup`, {
                            children: [` `, e.u]
                        })]
                    }), (0, A.jsx)(`p`, {
                        className: `text-sm text-[var(--muted)] max-w-[18ch] mt-3`,
                        children: e.c
                    })]
                }, e.c))
            })
        })]
    })
}

function B() {
    let [e, t] = (0, k.useState)(null), n = as.find(t => t.id === e);
    return (0, A.jsxs)(`section`, {
        className: `panel`,
        "data-side": `full`,
        id: `projetos`,
        children: [(0, A.jsx)(`img`, {
            className: `panel-bg`,
            "data-parallax": `0.32`,
            width: 2400,
            height: 1350,
            loading: `eager`,
            fetchPriority: `low`,
            decoding: `async`,
            alt: `Sala reformada ao entardecer`,
            title: `Projetos recentes de reforma`,
            src: `assets/projeto-sala.jpg`
        }), (0, A.jsx)(`div`, {
            className: `panel-veil`
        }), (0, A.jsxs)(`div`, {
            className: `panel-copy panel-copy--wide`,
            "data-parallax": `-0.08`,
            children: [(0, A.jsx)(`p`, {
                className: `stamp`,
                "data-reveal": !0,
                children: `04 — Projetos recentes`
            }), (0, A.jsxs)(`h2`, {
                "data-reveal": !0,
                children: [`Obras que já `, (0, A.jsx)(`em`, {
                    className: `accent`,
                    children: `viraram`
                }), ` lar.`]
            }), (0, A.jsx)(`div`, {
                className: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mt-6`,
                children: as.map(e => (0, A.jsxs)(`article`, {
                    className: `card overflow-hidden flex flex-col`,
                    "data-reveal": !0,
                    children: [(0, A.jsx)(`div`, {
                        className: `w-full h-48 md:h-56`,
                        children: (0, A.jsx)(`img`, {
                            src: e.img,
                            alt: e.title,
                            title: `${e.title} - reforma`,
                            className: `w-full h-full object-cover object-top`
                        })
                    }), (0, A.jsxs)(`div`, {
                        className: `p-4 md:p-5 flex flex-col gap-2 flex-1`,
                        children: [(0, A.jsx)(`p`, {
                            className: `idx`,
                            children: e.type
                        }), (0, A.jsx)(`h3`, {
                            className: `m-0 text-lg font-semibold tracking-tight`,
                            children: e.title
                        }), (0, A.jsxs)(`p`, {
                            className: `m-0 text-sm text-[var(--muted)]`,
                            children: [`Prazo: `, e.time]
                        }), (0, A.jsxs)(`button`, {
                            type: `button`,
                            onClick: () => t(e.id),
                            className: `cta cta-ghost !py-2 !text-sm mt-auto`,
                            children: [`Saiba mais `, (0, A.jsx)(`i`, {
                                className: `ri-arrow-right-line`
                            })]
                        })]
                    })]
                }, e.id))
            })]
        }), n && (0, A.jsx)(`div`, {
            className: `fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[color-mix(in_srgb,var(--bg)_85%,transparent)] backdrop-blur-sm`,
            onClick: () => t(null),
            children: (0, A.jsxs)(`div`, {
                className: `card max-w-2xl w-full overflow-hidden !bg-[var(--surface)]`,
                onClick: e => e.stopPropagation(),
                children: [(0, A.jsx)(`div`, {
                    className: `w-full h-64`,
                    children: (0, A.jsx)(`img`, {
                        src: n.img,
                        alt: n.title,
                        className: `w-full h-full object-cover object-top`
                    })
                }), (0, A.jsxs)(`div`, {
                    className: `p-6 flex flex-col gap-3`,
                    children: [(0, A.jsxs)(`p`, {
                        className: `stamp`,
                        children: [n.type, ` · `, n.time]
                    }), (0, A.jsx)(`h3`, {
                        className: `m-0 text-2xl font-semibold`,
                        children: n.title
                    }), (0, A.jsx)(`p`, {
                        className: `m-0 text-[15px] leading-relaxed text-[var(--muted)]`,
                        children: n.desc
                    }), (0, A.jsxs)(`div`, {
                        className: `flex flex-wrap gap-3`,
                        children: [(0, A.jsxs)(`a`, {
                            href: `#contato`,
                            onClick: () => t(null),
                            className: `cta`,
                            children: [`Quero algo assim `, (0, A.jsx)(`i`, {
                                className: `ri-arrow-right-line`
                            })]
                        }), (0, A.jsx)(`button`, {
                            type: `button`,
                            onClick: () => t(null),
                            className: `cta cta-ghost`,
                            children: `Fechar`
                        })]
                    })]
                })]
            })
        })]
    })
}

function us() {
    let [e, t] = (0, k.useState)(null), n = e === null ? null : ss[e];
    return (0, A.jsxs)(A.Fragment, {
        children: [(0, A.jsxs)(`section`, {
            className: `panel`,
            "data-side": `left`,
            id: `depoimentos`,
            children: [(0, A.jsx)(`img`, {
                className: `panel-bg`,
                "data-parallax": `0.32`,
                width: 2400,
                height: 1350,
                loading: `eager`,
                fetchPriority: `low`,
                decoding: `async`,
                alt: `Família em casa reformada`,
                title: `Depoimentos de clientes`,
                src: `assets/depoimentos.jpg`
            }), (0, A.jsx)(`div`, {
                className: `panel-veil`
            }), (0, A.jsxs)(`div`, {
                className: `panel-copy`,
                "data-parallax": `-0.08`,
                style: {
                    maxWidth: `560px`
                },
                children: [(0, A.jsx)(`p`, {
                    className: `stamp`,
                    "data-reveal": !0,
                    children: `05 — Depoimentos`
                }), (0, A.jsxs)(`h2`, {
                    "data-reveal": !0,
                    children: [`Quem morou na obra `, (0, A.jsx)(`em`, {
                        className: `accent`,
                        children: `recomenda`
                    }), `.`]
                }), (0, A.jsx)(`ul`, {
                    className: `list-none p-0 m-0 mt-6 flex flex-col gap-3`,
                    children: os.map(e => (0, A.jsxs)(`li`, {
                        className: `card p-4 md:p-5`,
                        "data-reveal": !0,
                        children: [(0, A.jsx)(`div`, {
                            className: `flex gap-1 text-[var(--accent)] text-sm mb-2`,
                            children: [1, 2, 3, 4, 5].map(e => (0, A.jsx)(`i`, {
                                className: `ri-star-fill`
                            }, e))
                        }), (0, A.jsxs)(`p`, {
                            className: `m-0 text-[15px] leading-relaxed`,
                            children: [`“`, e.text, `”`]
                        }), (0, A.jsxs)(`p`, {
                            className: `m-0 mt-3 text-sm text-[var(--muted)]`,
                            children: [(0, A.jsx)(`strong`, {
                                className: `text-[var(--text)] font-medium`,
                                children: e.name
                            }), ` · `, e.place]
                        })]
                    }, e.name))
                })]
            })]
        }), (0, A.jsxs)(`section`, {
            className: `panel`,
            "data-side": `full`,
            id: `galeria`,
            children: [(0, A.jsx)(`img`, {
                className: `panel-bg`,
                "data-parallax": `0.32`,
                width: 2400,
                height: 1350,
                loading: `eager`,
                fetchPriority: `low`,
                decoding: `async`,
                alt: `Textura de parede de gesso`,
                title: `Galeria de obras`,
                src: `assets/galeria-massa.jpg`
            }), (0, A.jsx)(`div`, {
                className: `panel-veil`
            }), (0, A.jsxs)(`div`, {
                className: `panel-copy panel-copy--wide`,
                "data-parallax": `-0.08`,
                children: [(0, A.jsx)(`p`, {
                    className: `stamp`,
                    "data-reveal": !0,
                    children: `06 — Galeria`
                }), (0, A.jsxs)(`h2`, {
                    "data-reveal": !0,
                    children: [`Fotos e vídeos `, (0, A.jsx)(`em`, {
                        className: `accent`,
                        children: `da obra`
                    }), `.`]
                }), (0, A.jsx)(`div`, {
                    className: `grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mt-6`,
                    children: ss.map((e, n) => (0, A.jsxs)(`button`, {
                        type: `button`,
                        onClick: () => t(n),
                        "data-reveal": !0,
                        className: `card relative overflow-hidden p-0 h-40 md:h-60 text-left text-[var(--text)]`,
                        children: [(0, A.jsx)(`img`, {
                            src: e.type === `video` ? e.poster : e.src,
                            alt: e.label,
                            title: `${e.label} - Casa Nova Reformas`,
                            className: `w-full h-full object-cover object-top`
                        }), e.type === `video` && (0, A.jsx)(`span`, {
                            className: `absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center bg-[var(--accent)] text-[var(--bg)]`,
                            children: (0, A.jsx)(`i`, {
                                className: `ri-film-line`
                            })
                        }), (0, A.jsx)(`span`, {
                            className: `absolute left-0 right-0 bottom-0 p-3 text-sm bg-gradient-to-t from-[color-mix(in_srgb,var(--bg)_85%,transparent)] to-transparent`,
                            children: e.label
                        })]
                    }, e.label))
                })]
            }), n && (0, A.jsx)(`div`, {
                className: `fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[color-mix(in_srgb,var(--bg)_90%,transparent)] backdrop-blur-sm`,
                onClick: () => t(null),
                children: (0, A.jsxs)(`div`, {
                    className: `max-w-4xl w-full`,
                    onClick: e => e.stopPropagation(),
                    children: [n.type === `video` ? (0, A.jsx)(`video`, {
                        src: n.src,
                        poster: n.poster,
                        controls: !0,
                        autoPlay: !0,
                        muted: !0,
                        playsInline: !0,
                        loop: !0,
                        className: `w-full rounded-lg`,
                        "aria-label": n.label
                    }) : (0, A.jsx)(`img`, {
                        src: n.src,
                        alt: n.label,
                        className: `w-full max-h-[80vh] object-contain rounded-lg`
                    }), (0, A.jsxs)(`div`, {
                        className: `flex items-center justify-between mt-3`,
                        children: [(0, A.jsx)(`p`, {
                            className: `m-0 text-sm`,
                            children: n.label
                        }), (0, A.jsxs)(`button`, {
                            type: `button`,
                            onClick: () => t(null),
                            className: `cta cta-ghost !mt-0`,
                            children: [`Fechar `, (0, A.jsx)(`i`, {
                                className: `ri-close-line`
                            })]
                        })]
                    })]
                })
            })]
        })]
    })
}
var ds = `https://readdy.ai/api/form/dcdcovvph3iaeus1grng`;

function fs() {
    let [e, t] = (0, k.useState)(!1), [n, r] = (0, k.useState)(!1), [i, a] = (0, k.useState)(``);
    return (0, A.jsxs)(`section`, {
        className: `panel`,
        "data-side": `right`,
        id: `contato`,
        children: [(0, A.jsx)(`img`, {
            className: `panel-bg`,
            "data-parallax": `0.32`,
            width: 2400,
            height: 1350,
            loading: `eager`,
            fetchPriority: `low`,
            decoding: `async`,
            alt: `Porta aberta para cômodo reformado ao pôr do sol`,
            title: `Peça seu orçamento de reforma`,
            src: `assets/contato.jpg`
        }), (0, A.jsx)(`div`, {
            className: `panel-veil`
        }), (0, A.jsxs)(`div`, {
            className: `panel-copy`,
            "data-parallax": `-0.08`,
            style: {
                maxWidth: `520px`,
                width: `100%`
            },
            children: [(0, A.jsx)(`p`, {
                className: `stamp`,
                "data-reveal": !0,
                children: `08 — Orçamento`
            }), (0, A.jsxs)(`h2`, {
                "data-reveal": !0,
                children: [`Conte sobre a sua `, (0, A.jsx)(`em`, {
                    className: `accent`,
                    children: `casa`
                }), `.`]
            }), (0, A.jsx)(`p`, {
                className: `sub`,
                "data-reveal": !0,
                children: `Respondemos em até 24 horas e marcamos a visita técnica gratuita.`
            }), (0, A.jsxs)(`form`, {
                id: `orcamento-form`,
                "data-readdy-form": !0,
                onSubmit: async e => {
                    e.preventDefault();
                    let n = e.currentTarget,
                        i = new FormData(n),
                        o = String(i.get(`contact_alt`) || ``).trim();
                    if (i.delete(`contact_alt`), a(``), r(!1), o) {
                        r(!0);
                        return
                    }
                    if (String(i.get(`mensagem`) || ``).length > 500) {
                        a(`A mensagem deve ter no máximo 500 caracteres.`);
                        return
                    }
                    if (!i.get(`nome`) || !i.get(`email`) || !i.get(`telefone`)) {
                        a(`Preencha nome, e-mail e telefone.`);
                        return
                    }
                    let s = new URLSearchParams;
                    i.forEach((e, t) => s.append(t, String(e))), t(!0);
                    try {
                        let e = await fetch(ds, {
                                method: `POST`,
                                headers: {
                                    "Content-Type": `application/x-www-form-urlencoded`
                                },
                                body: s.toString()
                            }),
                            t = await e.text(),
                            i = null;
                        try {
                            i = JSON.parse(t)
                        } catch {
                            i = null
                        }
                        let o = i ?.meta ?.message || i ?.message || i ?.meta ?.detail || t;
                        e.ok && i ?.code === `OK` && !/spam/i.test(o || ``) ? (r(!0), n.reset()) : a(o || `Não foi possível enviar. Tente novamente.`)
                    } catch {
                        a(`Falha de conexão. Tente novamente.`)
                    } finally {
                        t(!1)
                    }
                },
                className: `card p-4 md:p-6 mt-6 flex flex-col gap-3 !bg-[color-mix(in_srgb,var(--bg)_75%,transparent)]`,
                "data-reveal": !0,
                children: [(0, A.jsx)(`input`, {
                    type: `text`,
                    name: `contact_alt`,
                    className: `contact-alt-field`,
                    tabIndex: -1,
                    autoComplete: `off`,
                    "aria-hidden": `true`,
                    readOnly: !0
                }), (0, A.jsxs)(`div`, {
                    className: `grid grid-cols-1 sm:grid-cols-2 gap-3`,
                    children: [(0, A.jsx)(`div`, {
                        className: `min-w-0`,
                        children: (0, A.jsx)(`input`, {
                            className: `field`,
                            name: `nome`,
                            placeholder: `Seu nome`,
                            required: !0
                        })
                    }), (0, A.jsx)(`div`, {
                        className: `min-w-0`,
                        children: (0, A.jsx)(`input`, {
                            className: `field`,
                            name: `telefone`,
                            type: `tel`,
                            placeholder: `Telefone / WhatsApp`,
                            required: !0
                        })
                    })]
                }), (0, A.jsx)(`input`, {
                    className: `field`,
                    name: `email`,
                    type: `email`,
                    placeholder: `Seu e-mail`,
                    required: !0
                }), (0, A.jsxs)(`select`, {
                    className: `field`,
                    name: `servico`,
                    defaultValue: `Reforma completa`,
                    children: [(0, A.jsx)(`option`, {
                        children: `Reforma completa`
                    }), (0, A.jsx)(`option`, {
                        children: `Pequenos consertos`
                    }), (0, A.jsx)(`option`, {
                        children: `Pisos e revestimentos`
                    }), (0, A.jsx)(`option`, {
                        children: `Pintura`
                    }), (0, A.jsx)(`option`, {
                        children: `Elétrica e hidráulica`
                    })]
                }), (0, A.jsx)(`textarea`, {
                    className: `field resize-none`,
                    name: `mensagem`,
                    rows: 4,
                    maxLength: 500,
                    placeholder: `Descreva o que precisa (até 500 caracteres)`
                }), i && (0, A.jsxs)(`p`, {
                    className: `m-0 text-sm text-[var(--accent2)]`,
                    children: [(0, A.jsx)(`i`, {
                        className: `ri-error-warning-line`
                    }), ` `, i]
                }), n && (0, A.jsxs)(`p`, {
                    className: `m-0 text-sm text-[var(--accent)]`,
                    children: [(0, A.jsx)(`i`, {
                        className: `ri-check-line`
                    }), ` Pedido enviado! Entraremos em contato em breve.`]
                }), (0, A.jsxs)(`button`, {
                    type: `submit`,
                    disabled: e,
                    className: `cta justify-center w-full disabled:opacity-60`,
                    children: [e ? `Enviando...` : `Solicitar orçamento gratuito`, ` `, (0, A.jsx)(`i`, {
                        className: `ri-arrow-right-line`
                    })]
                })]
            })]
        })]
    })
}

function ps() {
    let [e, t] = (0, k.useState)(0);
    return (0, A.jsxs)(`section`, {
        id: `faq`,
        className: `relative overflow-clip py-20 md:py-28 px-4 md:px-[clamp(24px,8vw,160px)] bg-[var(--bg)]`,
        children: [(0, A.jsx)(`span`, {
            className: `panel-accent big-num`,
            "aria-hidden": `true`,
            "data-parallax": `0.55`,
            style: {
                left: `4vw`,
                top: `0`
            },
            children: `?`
        }), (0, A.jsxs)(`div`, {
            className: `relative z-[2] max-w-3xl mx-auto`,
            children: [(0, A.jsx)(`p`, {
                className: `stamp`,
                "data-reveal": !0,
                children: `07 — Dúvidas`
            }), (0, A.jsxs)(`h2`, {
                className: `sec-h2 mb-8`,
                "data-reveal": !0,
                children: [`Perguntas `, (0, A.jsx)(`em`, {
                    className: `accent`,
                    children: `frequentes`
                }), `.`]
            }), cs.map((n, r) => (0, A.jsxs)(`div`, {
                className: `border-t border-[color-mix(in_srgb,var(--text)_18%,transparent)]`,
                "data-reveal": !0,
                children: [(0, A.jsxs)(`button`, {
                    type: `button`,
                    onClick: () => t(e === r ? null : r),
                    className: `w-full flex items-center justify-between gap-4 py-5 bg-transparent border-0 text-left text-[var(--text)] text-base md:text-lg font-medium`,
                    children: [n.q, (0, A.jsx)(`span`, {
                        className: `w-6 h-6 flex items-center justify-center shrink-0`,
                        children: (0, A.jsx)(`i`, {
                            className: e === r ? `ri-subtract-line` : `ri-add-line`
                        })
                    })]
                }), (0, A.jsx)(`div`, {
                    className: `faq-body ${e===r?`open`:``}`,
                    children: (0, A.jsx)(`div`, {
                        className: `overflow-hidden`,
                        children: (0, A.jsx)(`p`, {
                            className: `m-0 pb-5 text-[15px] leading-relaxed text-[var(--muted)]`,
                            children: n.a
                        })
                    })
                })]
            }, n.q))]
        })]
    })
}

function ms() {
    return (0, A.jsxs)(`footer`, {
        className: `bg-[var(--surface)] px-4 md:px-[clamp(24px,8vw,160px)] pt-16 pb-8`,
        children: [(0, A.jsxs)(`div`, {
            className: `grid grid-cols-1 md:grid-cols-3 gap-10`,
            children: [(0, A.jsxs)(`div`, {
                "data-reveal": !0,
                children: [(0, A.jsxs)(`h2`, {
                    className: `sec-h2 !text-3xl md:!text-4xl`,
                    children: [`Casa Nova `, (0, A.jsx)(`em`, {
                        className: `accent`,
                        children: `Reformas`
                    })]
                }), (0, A.jsx)(`p`, {
                    className: `text-sm text-[var(--muted)] mt-3 max-w-[32ch]`,
                    children: `Consertos e reformas de casas e apartamentos com equipe própria.`
                })]
            }), (0, A.jsxs)(`div`, {
                "data-reveal": !0,
                className: `text-sm flex flex-col gap-2 text-[var(--muted)]`,
                children: [(0, A.jsx)(`p`, {
                    className: `stamp mb-2`,
                    children: `Contato`
                }), (0, A.jsxs)(`span`, {
                    children: [(0, A.jsx)(`i`, {
                        className: `ri-phone-line`
                    }), ` (11) 4002-8922`]
                }), (0, A.jsxs)(`span`, {
                    children: [(0, A.jsx)(`i`, {
                        className: `ri-mail-line`
                    }), ` contato@casanovareformas.com.br`]
                }), (0, A.jsxs)(`span`, {
                    children: [(0, A.jsx)(`i`, {
                        className: `ri-time-line`
                    }), ` Seg a Sáb, 8h às 18h`]
                })]
            }), (0, A.jsxs)(`div`, {
                "data-reveal": !0,
                className: `text-sm flex flex-col gap-2`,
                children: [(0, A.jsx)(`p`, {
                    className: `stamp mb-2`,
                    children: `Navegue`
                }), [
                    [`#servicos`, `Serviços`],
                    [`#projetos`, `Projetos`],
                    [`#galeria`, `Galeria`],
                    [`#contato`, `Orçamento`]
                ].map(([e, t]) => (0, A.jsx)(`a`, {
                    href: e,
                    className: `nav-link w-fit`,
                    children: t
                }, e)), (0, A.jsx)(`div`, {
                    className: `flex gap-2 mt-3`,
                    children: [`ri-instagram-line`, `ri-whatsapp-line`, `ri-facebook-line`].map(e => (0, A.jsx)(`a`, {
                        href: `#contato`,
                        "aria-label": `Rede social`,
                        className: `w-9 h-9 rounded-full flex items-center justify-center bg-[var(--bg)] text-[var(--text)] transition-colors hover:text-[var(--accent)]`,
                        children: (0, A.jsx)(`i`, {
                            className: e
                        })
                    }, e))
                })]
            })]
        }), (0, A.jsxs)(`div`, {
            className: `flex flex-col sm:flex-row justify-between gap-2 mt-12 pt-6 border-t border-[color-mix(in_srgb,var(--text)_12%,transparent)] text-xs text-[var(--muted)]`,
            children: [(0, A.jsx)(`span`, {
                children: `© 2026 Casa Nova Reformas. Todos os direitos reservados.`
            }), (0, A.jsx)(`span`, {
                children: `Feito com cuidado, como as nossas obras.`
            })]
        })]
    })
}

function hs() {
    return (0, k.useEffect)(() => {
        $o(), z()
    }, []), (0, A.jsxs)(A.Fragment, {
        children: [(0, A.jsx)(ns, {}), (0, A.jsxs)(`main`, {
            children: [(0, A.jsx)(rs, {}), (0, A.jsx)(ls, {}), (0, A.jsx)(B, {}), (0, A.jsx)(us, {}), (0, A.jsx)(ps, {}), (0, A.jsx)(fs, {})]
        }), (0, A.jsx)(ms, {})]
    })
}
var gs = s({
        default: () => _s
    }),
    _s = [{
        path: `/`,
        element: (0, A.jsx)(hs, {})
    }, {
        path: `*`,
        element: (0, A.jsx)(Zo, {})
    }],
    vs = s({
        navigatePromise: () => bs
    }),
    ys, bs = new Promise(e => {
        ys = e
    });

function xs() {
    let e = La(_s),
        t = Pa();
    return (0, k.useEffect)(() => {
        window.REACT_APP_NAVIGATE = t, ys(window.REACT_APP_NAVIGATE)
    }), e
}

function Ss() {
    return (0, A.jsx)(Er, {
        i18n: ei,
        children: (0, A.jsx)(Vo, {
            basename: ``,
            children: (0, A.jsx)(xs, {})
        })
    })
}(0, oi.createRoot)(document.getElementById(`root`)).render((0, A.jsx)(k.StrictMode, {
    children: (0, A.jsx)(Ss, {})
}));
//#sourceMappingURL=index-DRydQAZO.js.map