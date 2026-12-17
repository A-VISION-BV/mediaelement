/*!
* MediaElement.js
* http://www.mediaelementjs.com/
*
* Wrapper that mimics native HTML5 MediaElement (audio and video)
* using a variety of technologies (pure JavaScript, iframe)
*
* Copyright 2010-2017, John Dyer (http://j.hn/)
* License: MIT
*
*/
(function() {
	// \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") {
			for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
				desc = __getOwnPropDesc(from, key);
				__defProp(to, key, {
					get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
					enumerable: !desc || desc.enumerable
				});
			}
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));
	// __vite-browser-external
	var require___vite_browser_external = /* @__PURE__ */ __commonJSMin(((exports, module) => {
		module.exports = {};
	}));
	// node_modules/promise-polyfill/src/finally.js
	var import_document = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
		var topLevel = typeof global !== "undefined" ? global : typeof window !== "undefined" ? window : {};
		var minDoc = require___vite_browser_external();
		var doccy;
		if (typeof document !== "undefined") doccy = document;
		else {
			doccy = topLevel["__GLOBAL_DOCUMENT_CACHE@4"];
			if (!doccy) doccy = topLevel["__GLOBAL_DOCUMENT_CACHE@4"] = minDoc;
		}
		module.exports = doccy;
	})))());
	/**
	* @this {Promise}
	*/
	function finallyConstructor(callback) {
		var constructor = this.constructor;
		return this.then(function(value) {
			return constructor.resolve(callback()).then(function() {
				return value;
			});
		}, function(reason) {
			return constructor.resolve(callback()).then(function() {
				return constructor.reject(reason);
			});
		});
	}
	// node_modules/promise-polyfill/src/allSettled.js
	function allSettled(arr) {
		return new this(function(resolve, reject) {
			if (!(arr && typeof arr.length !== "undefined")) return reject(/* @__PURE__ */ new TypeError(typeof arr + " " + arr + " is not iterable(cannot read property Symbol(Symbol.iterator))"));
			var args = Array.prototype.slice.call(arr);
			if (args.length === 0) return resolve([]);
			var remaining = args.length;
			function res(i, val) {
				if (val && (typeof val === "object" || typeof val === "function")) {
					var then = val.then;
					if (typeof then === "function") {
						then.call(val, function(val) {
							res(i, val);
						}, function(e) {
							args[i] = {
								status: "rejected",
								reason: e
							};
							if (--remaining === 0) resolve(args);
						});
						return;
					}
				}
				args[i] = {
					status: "fulfilled",
					value: val
				};
				if (--remaining === 0) resolve(args);
			}
			for (var i = 0; i < args.length; i++) res(i, args[i]);
		});
	}
	// node_modules/promise-polyfill/src/any.js
	/**
	* @constructor
	*/
	function AggregateError(errors, message) {
		this.name = "AggregateError", this.errors = errors;
		this.message = message || "";
	}
	AggregateError.prototype = Error.prototype;
	function any(arr) {
		var P = this;
		return new P(function(resolve, reject) {
			if (!(arr && typeof arr.length !== "undefined")) return reject(/* @__PURE__ */ new TypeError("Promise.any accepts an array"));
			var args = Array.prototype.slice.call(arr);
			if (args.length === 0) return reject();
			var rejectionReasons = [];
			for (var i = 0; i < args.length; i++) try {
				P.resolve(args[i]).then(resolve).catch(function(error) {
					rejectionReasons.push(error);
					if (rejectionReasons.length === args.length) reject(new AggregateError(rejectionReasons, "All promises were rejected"));
				});
			} catch (ex) {
				reject(ex);
			}
		});
	}
	// node_modules/promise-polyfill/src/index.js
	var setTimeoutFunc = setTimeout;
	function isArray(x) {
		return Boolean(x && typeof x.length !== "undefined");
	}
	function noop() {}
	function bind(fn, thisArg) {
		return function() {
			fn.apply(thisArg, arguments);
		};
	}
	/**
	* @constructor
	* @param {Function} fn
	*/
	function Promise$1(fn) {
		if (!(this instanceof Promise$1)) throw new TypeError("Promises must be constructed via new");
		if (typeof fn !== "function") throw new TypeError("not a function");
		/** @type {!number} */
		this._state = 0;
		/** @type {!boolean} */
		this._handled = false;
		/** @type {Promise|undefined} */
		this._value = void 0;
		/** @type {!Array<!Function>} */
		this._deferreds = [];
		doResolve(fn, this);
	}
	function handle(self, deferred) {
		while (self._state === 3) self = self._value;
		if (self._state === 0) {
			self._deferreds.push(deferred);
			return;
		}
		self._handled = true;
		Promise$1._immediateFn(function() {
			var cb = self._state === 1 ? deferred.onFulfilled : deferred.onRejected;
			if (cb === null) {
				(self._state === 1 ? resolve : reject)(deferred.promise, self._value);
				return;
			}
			var ret;
			try {
				ret = cb(self._value);
			} catch (e) {
				reject(deferred.promise, e);
				return;
			}
			resolve(deferred.promise, ret);
		});
	}
	function resolve(self, newValue) {
		try {
			if (newValue === self) throw new TypeError("A promise cannot be resolved with itself.");
			if (newValue && (typeof newValue === "object" || typeof newValue === "function")) {
				var then = newValue.then;
				if (newValue instanceof Promise$1) {
					self._state = 3;
					self._value = newValue;
					finale(self);
					return;
				} else if (typeof then === "function") {
					doResolve(bind(then, newValue), self);
					return;
				}
			}
			self._state = 1;
			self._value = newValue;
			finale(self);
		} catch (e) {
			reject(self, e);
		}
	}
	function reject(self, newValue) {
		self._state = 2;
		self._value = newValue;
		finale(self);
	}
	function finale(self) {
		if (self._state === 2 && self._deferreds.length === 0) Promise$1._immediateFn(function() {
			if (!self._handled) Promise$1._unhandledRejectionFn(self._value);
		});
		for (var i = 0, len = self._deferreds.length; i < len; i++) handle(self, self._deferreds[i]);
		self._deferreds = null;
	}
	/**
	* @constructor
	*/
	function Handler(onFulfilled, onRejected, promise) {
		this.onFulfilled = typeof onFulfilled === "function" ? onFulfilled : null;
		this.onRejected = typeof onRejected === "function" ? onRejected : null;
		this.promise = promise;
	}
	/**
	* Take a potentially misbehaving resolver function and make sure
	* onFulfilled and onRejected are only called once.
	*
	* Makes no guarantees about asynchrony.
	*/
	function doResolve(fn, self) {
		var done = false;
		try {
			fn(function(value) {
				if (done) return;
				done = true;
				resolve(self, value);
			}, function(reason) {
				if (done) return;
				done = true;
				reject(self, reason);
			});
		} catch (ex) {
			if (done) return;
			done = true;
			reject(self, ex);
		}
	}
	Promise$1.prototype["catch"] = function(onRejected) {
		return this.then(null, onRejected);
	};
	Promise$1.prototype.then = function(onFulfilled, onRejected) {
		var prom = new this.constructor(noop);
		handle(this, new Handler(onFulfilled, onRejected, prom));
		return prom;
	};
	Promise$1.prototype["finally"] = finallyConstructor;
	Promise$1.all = function(arr) {
		return new Promise$1(function(resolve, reject) {
			if (!isArray(arr)) return reject(/* @__PURE__ */ new TypeError("Promise.all accepts an array"));
			var args = Array.prototype.slice.call(arr);
			if (args.length === 0) return resolve([]);
			var remaining = args.length;
			function res(i, val) {
				try {
					if (val && (typeof val === "object" || typeof val === "function")) {
						var then = val.then;
						if (typeof then === "function") {
							then.call(val, function(val) {
								res(i, val);
							}, reject);
							return;
						}
					}
					args[i] = val;
					if (--remaining === 0) resolve(args);
				} catch (ex) {
					reject(ex);
				}
			}
			for (var i = 0; i < args.length; i++) res(i, args[i]);
		});
	};
	Promise$1.any = any;
	Promise$1.allSettled = allSettled;
	Promise$1.resolve = function(value) {
		if (value && typeof value === "object" && value.constructor === Promise$1) return value;
		return new Promise$1(function(resolve) {
			resolve(value);
		});
	};
	Promise$1.reject = function(value) {
		return new Promise$1(function(resolve, reject) {
			reject(value);
		});
	};
	Promise$1.race = function(arr) {
		return new Promise$1(function(resolve, reject) {
			if (!isArray(arr)) return reject(/* @__PURE__ */ new TypeError("Promise.race accepts an array"));
			for (var i = 0, len = arr.length; i < len; i++) Promise$1.resolve(arr[i]).then(resolve, reject);
		});
	};
	Promise$1._immediateFn = typeof setImmediate === "function" && function(fn) {
		setImmediate(fn);
	} || function(fn) {
		setTimeoutFunc(fn, 0);
	};
	Promise$1._unhandledRejectionFn = function _unhandledRejectionFn(err) {
		if (typeof console !== "undefined" && console) console.warn("Possible Unhandled Promise Rejection:", err);
	};
	/*! svg4everybody v2.1.9 | github.com/jonathantneal/svg4everybody */
	// src/js/utils/polyfill.js
	var import_svg4everybody = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module, this$1) => {
		var define;
		(function(root, factory) {
			"function" == typeof define && define.amd ? define([], function() {
				return root.svg4everybody = factory();
			}) : "object" == typeof module && module.exports ? module.exports = factory() : root.svg4everybody = factory();
		})(this$1, function() {
			function embed(parent, svg, target) {
				if (target) {
					var fragment = document.createDocumentFragment(), viewBox = !svg.hasAttribute("viewBox") && target.getAttribute("viewBox");
					viewBox && svg.setAttribute("viewBox", viewBox);
					for (var clone = target.cloneNode(!0); clone.childNodes.length;) fragment.appendChild(clone.firstChild);
					parent.appendChild(fragment);
				}
			}
			function loadreadystatechange(xhr) {
				xhr.onreadystatechange = function() {
					if (4 === xhr.readyState) {
						var cachedDocument = xhr._cachedDocument;
						cachedDocument || (cachedDocument = xhr._cachedDocument = document.implementation.createHTMLDocument(""), cachedDocument.body.innerHTML = xhr.responseText, xhr._cachedTarget = {}), xhr._embeds.splice(0).map(function(item) {
							var target = xhr._cachedTarget[item.id];
							target || (target = xhr._cachedTarget[item.id] = cachedDocument.getElementById(item.id)), embed(item.parent, item.svg, target);
						});
					}
				}, xhr.onreadystatechange();
			}
			function svg4everybody(rawopts) {
				function oninterval() {
					for (var index = 0; index < uses.length;) {
						var use = uses[index], parent = use.parentNode, svg = getSVGAncestor(parent), src = use.getAttribute("xlink:href") || use.getAttribute("href");
						if (!src && opts.attributeName && (src = use.getAttribute(opts.attributeName)), svg && src) {
							if (polyfill) {
								if (!opts.validate || opts.validate(src, svg, use)) {
									parent.removeChild(use);
									var srcSplit = src.split("#"), url = srcSplit.shift(), id = srcSplit.join("#");
									if (url.length) {
										var xhr = requests[url];
										xhr || (xhr = requests[url] = new XMLHttpRequest(), xhr.open("GET", url), xhr.send(), xhr._embeds = []), xhr._embeds.push({
											parent,
											svg,
											id
										}), loadreadystatechange(xhr);
									} else embed(parent, svg, document.getElementById(id));
								} else ++index, ++numberOfSvgUseElementsToBypass;
							}
						} else ++index;
					}
					(!uses.length || uses.length - numberOfSvgUseElementsToBypass > 0) && requestAnimationFrame(oninterval, 67);
				}
				var polyfill, opts = Object(rawopts), newerIEUA = /\bTrident\/[567]\b|\bMSIE (?:9|10)\.0\b/, webkitUA = /\bAppleWebKit\/(\d+)\b/, olderEdgeUA = /\bEdge\/12\.(\d+)\b/, edgeUA = /\bEdge\/.(\d+)\b/, inIframe = window.top !== window.self;
				polyfill = "polyfill" in opts ? opts.polyfill : newerIEUA.test(navigator.userAgent) || (navigator.userAgent.match(olderEdgeUA) || [])[1] < 10547 || (navigator.userAgent.match(webkitUA) || [])[1] < 537 || edgeUA.test(navigator.userAgent) && inIframe;
				var requests = {}, requestAnimationFrame = window.requestAnimationFrame || setTimeout, uses = document.getElementsByTagName("use"), numberOfSvgUseElementsToBypass = 0;
				polyfill && oninterval();
			}
			function getSVGAncestor(node) {
				for (var svg = node; "svg" !== svg.nodeName.toLowerCase() && (svg = svg.parentNode););
				return svg;
			}
			return svg4everybody;
		});
	})))());
	/**
	* Polyfill
	*
	* Mimics the missing methods like Object.assign, CustomEvent, etc., as a way to avoid including the whole list
	* of polyfills provided by Babel.
	*/
	(function(arr) {
		arr.forEach(function(item) {
			if (Object.prototype.hasOwnProperty.call(item, "remove")) return;
			Object.defineProperty(item, "remove", {
				configurable: true,
				enumerable: true,
				writable: true,
				value: function remove() {
					this.parentNode.removeChild(this);
				}
			});
		});
	})([
		Element.prototype,
		CharacterData.prototype,
		DocumentType.prototype
	]);
	(function() {
		if (typeof window.CustomEvent === "function") return false;
		function CustomEvent(event, params) {
			params = params || {
				bubbles: false,
				cancelable: false,
				detail: void 0
			};
			const evt = import_document.default.createEvent("CustomEvent");
			evt.initCustomEvent(event, params.bubbles, params.cancelable, params.detail);
			return evt;
		}
		CustomEvent.prototype = window.Event.prototype;
		window.CustomEvent = CustomEvent;
	})();
	if (typeof Object.assign !== "function") Object.assign = function(target) {
		if (target === null || target === void 0) throw new TypeError("Cannot convert undefined or null to object");
		const to = Object(target);
		for (let index = 1, total = arguments.length; index < total; index++) {
			const nextSource = arguments[index];
			if (nextSource !== null) {
				for (const nextKey in nextSource) if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) to[nextKey] = nextSource[nextKey];
			}
		}
		return to;
	};
	if (!String.prototype.startsWith) String.prototype.startsWith = function(searchString, position) {
		position = position || 0;
		return this.substr(position, searchString.length) === searchString;
	};
	if (!Element.prototype.matches) Element.prototype.matches = Element.prototype.matchesSelector || Element.prototype.mozMatchesSelector || Element.prototype.msMatchesSelector || Element.prototype.oMatchesSelector || Element.prototype.webkitMatchesSelector || function(s) {
		let matches = (this.document || this.ownerDocument).querySelectorAll(s), i = matches.length - 1;
		while (--i >= 0 && matches.item(i) !== this);
		return i > -1;
	};
	if (window.Element && !Element.prototype.closest) Element.prototype.closest = function(s) {
		let matches = (this.document || this.ownerDocument).querySelectorAll(s), i, el = this;
		do {
			i = matches.length;
			while (--i >= 0 && matches.item(i) !== el);
		} while (i < 0 && (el = el.parentElement));
		return el;
	};
	(function() {
		let lastTime = 0;
		const vendors = [
			"ms",
			"moz",
			"webkit",
			"o"
		];
		for (let x = 0; x < vendors.length && !window.requestAnimationFrame; ++x) {
			window.requestAnimationFrame = window[vendors[x] + "RequestAnimationFrame"];
			window.cancelAnimationFrame = window[vendors[x] + "CancelAnimationFrame"] || window[vendors[x] + "CancelRequestAnimationFrame"];
		}
		if (!window.requestAnimationFrame) window.requestAnimationFrame = function(callback) {
			const currTime = (/* @__PURE__ */ new Date()).getTime();
			const timeToCall = Math.max(0, 16 - (currTime - lastTime));
			const id = window.setTimeout(function() {
				callback(currTime + timeToCall);
			}, timeToCall);
			lastTime = currTime + timeToCall;
			return id;
		};
		if (!window.cancelAnimationFrame) window.cancelAnimationFrame = function(id) {
			clearTimeout(id);
		};
	})();
	if (/firefox/i.test(navigator.userAgent)) {
		var getComputedStyle = window.getComputedStyle;
		window.getComputedStyle = (el, pseudoEl) => {
			const t = getComputedStyle(el, pseudoEl);
			return t === null ? { getPropertyValue: function() {} } : t;
		};
	}
	if (!window.Promise) window.Promise = Promise$1;
	(0, import_svg4everybody.default)();
	(function(constructor) {
		if (constructor && constructor.prototype && constructor.prototype.children === null) Object.defineProperty(constructor.prototype, "children", { get: function() {
			let i = 0, node, nodes = this.childNodes, children = [];
			while (node = nodes[i++]) if (node.nodeType === 1) children.push(node);
			return children;
		} });
	})(window.Node || window.Element);
	// src/js/core/mejs.js
	var import_window = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
		var win;
		if (typeof window !== "undefined") win = window;
		else if (typeof global !== "undefined") win = global;
		else if (typeof self !== "undefined") win = self;
		else win = {};
		module.exports = win;
	})))());
	var mejs = {};
	mejs.version = "7.1.0";
	mejs.html5media = {
		/**
		* @type {String[]}
		*/
		properties: [
			"volume",
			"src",
			"currentTime",
			"muted",
			"duration",
			"paused",
			"ended",
			"buffered",
			"error",
			"networkState",
			"readyState",
			"seeking",
			"seekable",
			"currentSrc",
			"preload",
			"bufferedBytes",
			"bufferedTime",
			"initialTime",
			"startOffsetTime",
			"defaultPlaybackRate",
			"playbackRate",
			"played",
			"autoplay",
			"loop",
			"controls"
		],
		readOnlyProperties: [
			"duration",
			"paused",
			"ended",
			"buffered",
			"error",
			"networkState",
			"readyState",
			"seeking",
			"seekable"
		],
		/**
		* @type {String[]}
		*/
		methods: [
			"load",
			"play",
			"pause",
			"canPlayType"
		],
		/**
		* @type {String[]}
		*/
		events: [
			"loadstart",
			"durationchange",
			"loadedmetadata",
			"loadeddata",
			"progress",
			"canplay",
			"canplaythrough",
			"suspend",
			"abort",
			"error",
			"emptied",
			"stalled",
			"play",
			"playing",
			"pause",
			"waiting",
			"seeking",
			"seeked",
			"timeupdate",
			"ended",
			"ratechange",
			"volumechange"
		],
		/**
		* @type {String[]}
		*/
		mediaTypes: [
			"audio/mp3",
			"audio/ogg",
			"audio/oga",
			"audio/wav",
			"audio/x-wav",
			"audio/wave",
			"audio/x-pn-wav",
			"audio/mpeg",
			"audio/mp4",
			"video/mp4",
			"video/webm",
			"video/ogg",
			"video/ogv"
		]
	};
	import_window.default.mejs = mejs;
	// src/js/utils/general.js
	/**
	*
	* @param {String} input
	* @return {string}
	*/
	function escapeHTML(input) {
		if (typeof input !== "string") throw new Error("Argument passed must be a string");
		const map = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			"\"": "&quot;"
		};
		return input.replace(/[&<>"]/g, (c) => {
			return map[c];
		});
	}
	function debounce(func, wait, immediate = false) {
		if (typeof func !== "function") throw new Error("First argument must be a function");
		if (typeof wait !== "number") throw new Error("Second argument must be a numeric value");
		let timeout;
		return () => {
			const context = this, args = arguments;
			const later = () => {
				timeout = null;
				if (!immediate) func.apply(context, args);
			};
			const callNow = immediate && !timeout;
			clearTimeout(timeout);
			timeout = setTimeout(later, wait);
			if (callNow) func.apply(context, args);
		};
	}
	/**
	* Determine if an object contains any elements
	*
	* @see http://stackoverflow.com/questions/679915/how-do-i-test-for-an-empty-javascript-object
	* @param {Object} instance
	* @return {Boolean}
	*/
	function isObjectEmpty(instance) {
		return Object.getOwnPropertyNames(instance).length <= 0;
	}
	/**
	* Group a string of events into `document` (d) and `window` (w) events
	*
	* @param {String} events  List of space separated events
	* @param {String} id      Namespace appended to events
	* @return {{d: Array, w: Array}}
	*/
	function splitEvents(events, id) {
		const rwindow = /^((after|before)print|(before)?unload|hashchange|message|o(ff|n)line|page(hide|show)|popstate|resize|storage)\b/;
		const ret = {
			d: [],
			w: []
		};
		(events || "").split(" ").forEach((v) => {
			const eventName = `${v}${id ? `.${id}` : ""}`;
			if (eventName.startsWith(".")) {
				ret.d.push(eventName);
				ret.w.push(eventName);
			} else ret[rwindow.test(v) ? "w" : "d"].push(eventName);
		});
		ret.d = ret.d.join(" ");
		ret.w = ret.w.join(" ");
		return ret;
	}
	/**
	*
	* @param {string} eventName
	* @param {*} target
	* @return {Event|Object}
	*/
	function createEvent(eventName, target, isIframe) {
		if (typeof eventName !== "string") throw new Error("Event name must be a string");
		const eventFrags = eventName.match(/([a-z]+\.([a-z]+))/i), detail = {
			target,
			isIframe
		};
		if (eventFrags !== null) {
			eventName = eventFrags[1];
			detail.namespace = eventFrags[2];
		}
		return new window.CustomEvent(eventName, { detail });
	}
	/**
	* Returns true if targetNode appears after sourceNode in the dom.
	* @param {HTMLElement} sourceNode - the source node for comparison
	* @param {HTMLElement} targetNode - the node to compare against sourceNode
	*/
	function isNodeAfter(sourceNode, targetNode) {
		return !!(sourceNode && targetNode && sourceNode.compareDocumentPosition(targetNode) & 2);
	}
	/**
	* Determines if a value is a string
	*
	* @param {*} value to check
	* @returns {Boolean} True if a value is a string
	*/
	function isString(value) {
		return typeof value === "string";
	}
	mejs.Utils = mejs.Utils || {};
	mejs.Utils.escapeHTML = escapeHTML;
	mejs.Utils.debounce = debounce;
	mejs.Utils.isObjectEmpty = isObjectEmpty;
	mejs.Utils.splitEvents = splitEvents;
	mejs.Utils.createEvent = createEvent;
	mejs.Utils.isNodeAfter = isNodeAfter;
	mejs.Utils.isString = isString;
	// src/js/utils/media.js
	var typeChecks = [];
	/**
	*
	* @param {String} url
	* @return {String}
	*/
	function absolutizeUrl(url) {
		if (typeof url !== "string") throw new Error("`url` argument must be a string");
		const el = document.createElement("div");
		el.innerHTML = `<a href="${escapeHTML(url)}">x</a>`;
		return el.firstChild.href;
	}
	/**
	* Get the format of a specific media, based on URL and additionally its mime type
	*
	* @param {String} url
	* @param {String} type
	* @return {String}
	*/
	function formatType(url, type = "") {
		return url && !type ? getTypeFromFile(url) : type;
	}
	/**
	* Return the mime part of the type in case the attribute contains the codec
	* (`video/mp4; codecs="avc1.42E01E, mp4a.40.2"` becomes `video/mp4`)
	*
	* @see http://www.whatwg.org/specs/web-apps/current-work/multipage/video.html#the-source-element
	* @param {String} type
	* @return {String}
	*/
	function getMimeFromType(type) {
		if (typeof type !== "string") throw new Error("`type` argument must be a string");
		return type && type.indexOf(";") > -1 ? type.substr(0, type.indexOf(";")) : type;
	}
	/**
	* Get the type of media based on URL structure
	*
	* @param {String} url
	* @return {String}
	*/
	function getTypeFromFile(url) {
		if (typeof url !== "string") throw new Error("`url` argument must be a string");
		for (let i = 0, total = typeChecks.length; i < total; i++) {
			const type = typeChecks[i](url);
			if (type) return type;
		}
		const normalizedExt = normalizeExtension(getExtension(url));
		let mime = "video/mp4";
		if (normalizedExt) {
			if (~[
				"mp4",
				"m4v",
				"ogg",
				"ogv",
				"webm",
				"mpeg"
			].indexOf(normalizedExt)) mime = `video/${normalizedExt}`;
			else if ("mov" === normalizedExt) mime = "video/quicktime";
			else if (~[
				"mp3",
				"oga",
				"wav",
				"mid",
				"midi"
			].indexOf(normalizedExt)) mime = `audio/${normalizedExt}`;
		}
		return mime;
	}
	/**
	* Get media file extension from URL
	*
	* @param {String} url
	* @return {String}
	*/
	function getExtension(url) {
		if (typeof url !== "string") throw new Error("`url` argument must be a string");
		const baseName = url.split("?")[0].split("\\").pop().split("/").pop();
		return ~baseName.indexOf(".") ? baseName.substring(baseName.lastIndexOf(".") + 1) : "";
	}
	/**
	* Get standard extension of a media file
	*
	* @param {String} extension
	* @return {String}
	*/
	function normalizeExtension(extension) {
		if (typeof extension !== "string") throw new Error("`extension` argument must be a string");
		switch (extension) {
			case "mp4":
			case "m4v": return "mp4";
			case "webm":
			case "webma":
			case "webmv": return "webm";
			case "ogg":
			case "oga":
			case "ogv": return "ogg";
			default: return extension;
		}
	}
	mejs.Utils = mejs.Utils || {};
	mejs.Utils.typeChecks = typeChecks;
	mejs.Utils.absolutizeUrl = absolutizeUrl;
	mejs.Utils.formatType = formatType;
	mejs.Utils.getMimeFromType = getMimeFromType;
	mejs.Utils.getTypeFromFile = getTypeFromFile;
	mejs.Utils.getExtension = getExtension;
	mejs.Utils.normalizeExtension = normalizeExtension;
	// src/js/core/renderer.js
	/**
	*
	* Class to manage renderer selection and addition.
	* @class Renderer
	*/
	var Renderer = class {
		constructor() {
			this.renderers = {};
			this.order = [];
		}
		/**
		* Register a new renderer.
		*
		* @param {Object} renderer - An object with all the rendered information (name REQUIRED)
		* @method add
		*/
		add(renderer) {
			if (renderer.name === void 0) throw new TypeError("renderer must contain at least `name` property");
			this.renderers[renderer.name] = renderer;
			this.order.push(renderer.name);
		}
		/**
		* Iterate a list of renderers to determine which one should the player use.
		*
		* @param {Object[]} mediaFiles - A list of source and type obtained from video/audio/source tags: [{src:'',type:''}]
		* @param {?String[]} renderers - Optional list of pre-selected renderers
		* @return {?Object} The renderer's name and source selected
		* @method select
		*/
		select(mediaFiles, renderers = []) {
			const renderersLength = renderers.length;
			renderers = renderers.length ? renderers : this.order;
			if (!renderersLength) {
				const rendererIndicator = [/^(html5|native)/i, /iframe$/i], rendererRanking = (renderer) => {
					for (let i = 0, total = rendererIndicator.length; i < total; i++) if (rendererIndicator[i].test(renderer)) return i;
					return rendererIndicator.length;
				};
				renderers.sort((a, b) => {
					return rendererRanking(a) - rendererRanking(b);
				});
			}
			for (let i = 0, total = renderers.length; i < total; i++) {
				const key = renderers[i], renderer = this.renderers[key];
				if (renderer !== null && renderer !== void 0) {
					for (let j = 0, jl = mediaFiles.length; j < jl; j++) if (typeof renderer.canPlayType === "function" && typeof mediaFiles[j].type === "string" && renderer.canPlayType(mediaFiles[j].type)) return {
						rendererName: renderer.name,
						src: mediaFiles[j].src
					};
				}
			}
			return null;
		}
		set order(order) {
			if (!Array.isArray(order)) throw new TypeError("order must be an array of strings.");
			this._order = order;
		}
		set renderers(renderers) {
			if (renderers !== null && typeof renderers !== "object") throw new TypeError("renderers must be an array of objects.");
			this._renderers = renderers;
		}
		get renderers() {
			return this._renderers;
		}
		get order() {
			return this._order;
		}
	};
	var renderer = new Renderer();
	mejs.Renderers = renderer;
	// src/js/utils/constants.js
	var NAV = import_window.default.navigator;
	var UA = NAV.userAgent.toLowerCase();
	var IS_IPAD = /ipad/i.test(UA) && !import_window.default.MSStream;
	var IS_IPHONE = /iphone/i.test(UA) && !import_window.default.MSStream;
	var IS_IPOD = /ipod/i.test(UA) && !import_window.default.MSStream;
	var IS_IOS = iOS();
	function iOS() {
		return [
			"iPad Simulator",
			"iPhone Simulator",
			"iPod Simulator",
			"iPad",
			"iPhone",
			"iPod"
		].includes(navigator.platform) || navigator.userAgent.includes("Mac") && "ontouchend" in import_document.default;
	}
	var IS_ANDROID = /android/i.test(UA);
	var IS_IE = /(trident|microsoft)/i.test(NAV.appName);
	var IS_EDGE = "msLaunchUri" in NAV && !("documentMode" in import_document.default);
	var IS_CHROME = /chrome/i.test(UA);
	var IS_FIREFOX = /firefox/i.test(UA);
	var IS_SAFARI = /safari/i.test(UA) && !IS_CHROME;
	var IS_STOCK_ANDROID = /^mozilla\/\d+\.\d+\s\(linux;\su;/i.test(UA);
	var HAS_MSE = "MediaSource" in import_window.default;
	var SUPPORT_PASSIVE_EVENT = (() => {
		let supportsPassive = false;
		try {
			const opts = Object.defineProperty({}, "passive", { get: function() {
				supportsPassive = true;
				return true;
			} });
			import_window.default.addEventListener("test", null, opts);
		} catch (e) {}
		return supportsPassive;
	})();
	var html5Elements = [
		"source",
		"track",
		"audio",
		"video"
	];
	var video;
	for (let i = 0, total = html5Elements.length; i < total; i++) video = import_document.default.createElement(html5Elements[i]);
	var SUPPORTS_NATIVE_HLS = IS_SAFARI || IS_IE && /edge/i.test(UA);
	var hasiOSFullScreen = video.webkitEnterFullscreen !== void 0;
	var hasNativeFullscreen = video.requestFullscreen !== void 0;
	if (hasiOSFullScreen && /mac os x 10_5/i.test(UA)) {
		hasNativeFullscreen = false;
		hasiOSFullScreen = false;
	}
	var hasWebkitNativeFullScreen = video.webkitRequestFullScreen !== void 0;
	var hasMozNativeFullScreen = video.mozRequestFullScreen !== void 0;
	var hasMsNativeFullScreen = video.msRequestFullscreen !== void 0;
	var hasTrueNativeFullScreen = hasWebkitNativeFullScreen || hasMozNativeFullScreen || hasMsNativeFullScreen;
	var nativeFullScreenEnabled = hasTrueNativeFullScreen;
	var fullScreenEventName = "";
	var isFullScreen;
	var requestFullScreen;
	var cancelFullScreen;
	if (hasMozNativeFullScreen) nativeFullScreenEnabled = import_document.default.mozFullScreenEnabled;
	else if (hasMsNativeFullScreen) nativeFullScreenEnabled = import_document.default.msFullscreenEnabled;
	if (IS_CHROME) hasiOSFullScreen = false;
	if (hasTrueNativeFullScreen) {
		if (hasWebkitNativeFullScreen) fullScreenEventName = "webkitfullscreenchange";
		else if (hasMozNativeFullScreen) fullScreenEventName = "fullscreenchange";
		else if (hasMsNativeFullScreen) fullScreenEventName = "MSFullscreenChange";
		isFullScreen = () => {
			if (hasMozNativeFullScreen) return import_document.default.mozFullScreen;
			else if (hasWebkitNativeFullScreen) return import_document.default.webkitIsFullScreen;
			else if (hasMsNativeFullScreen) return import_document.default.msFullscreenElement !== null;
		};
		requestFullScreen = (el) => {
			if (hasWebkitNativeFullScreen) el.webkitRequestFullScreen();
			else if (hasMozNativeFullScreen) el.mozRequestFullScreen();
			else if (hasMsNativeFullScreen) el.msRequestFullscreen();
		};
		cancelFullScreen = () => {
			if (hasWebkitNativeFullScreen) import_document.default.webkitCancelFullScreen();
			else if (hasMozNativeFullScreen) import_document.default.mozCancelFullScreen();
			else if (hasMsNativeFullScreen) import_document.default.msExitFullscreen();
		};
	}
	var HAS_NATIVE_FULLSCREEN = hasNativeFullscreen;
	var HAS_WEBKIT_NATIVE_FULLSCREEN = hasWebkitNativeFullScreen;
	var HAS_MOZ_NATIVE_FULLSCREEN = hasMozNativeFullScreen;
	var HAS_MS_NATIVE_FULLSCREEN = hasMsNativeFullScreen;
	var HAS_IOS_FULLSCREEN = hasiOSFullScreen;
	var HAS_TRUE_NATIVE_FULLSCREEN = hasTrueNativeFullScreen;
	var HAS_NATIVE_FULLSCREEN_ENABLED = nativeFullScreenEnabled;
	var FULLSCREEN_EVENT_NAME = fullScreenEventName;
	mejs.Features = mejs.Features || {};
	mejs.Features.isiPad = IS_IPAD;
	mejs.Features.isiPod = IS_IPOD;
	mejs.Features.isiPhone = IS_IPHONE;
	mejs.Features.isiOS = mejs.Features.isiPhone || mejs.Features.isiPad;
	mejs.Features.isAndroid = IS_ANDROID;
	mejs.Features.isIE = IS_IE;
	mejs.Features.isEdge = IS_EDGE;
	mejs.Features.isChrome = IS_CHROME;
	mejs.Features.isFirefox = IS_FIREFOX;
	mejs.Features.isSafari = IS_SAFARI;
	mejs.Features.isStockAndroid = IS_STOCK_ANDROID;
	mejs.Features.hasMSE = HAS_MSE;
	mejs.Features.supportsNativeHLS = SUPPORTS_NATIVE_HLS;
	mejs.Features.supportsPointerEvents = true;
	mejs.Features.supportsPassiveEvent = SUPPORT_PASSIVE_EVENT;
	mejs.Features.hasiOSFullScreen = HAS_IOS_FULLSCREEN;
	mejs.Features.hasNativeFullscreen = HAS_NATIVE_FULLSCREEN;
	mejs.Features.hasWebkitNativeFullScreen = HAS_WEBKIT_NATIVE_FULLSCREEN;
	mejs.Features.hasMozNativeFullScreen = HAS_MOZ_NATIVE_FULLSCREEN;
	mejs.Features.hasMsNativeFullScreen = HAS_MS_NATIVE_FULLSCREEN;
	mejs.Features.hasTrueNativeFullScreen = HAS_TRUE_NATIVE_FULLSCREEN;
	mejs.Features.nativeFullScreenEnabled = HAS_NATIVE_FULLSCREEN_ENABLED;
	mejs.Features.fullScreenEventName = FULLSCREEN_EVENT_NAME;
	mejs.Features.isFullScreen = isFullScreen;
	mejs.Features.requestFullScreen = requestFullScreen;
	mejs.Features.cancelFullScreen = cancelFullScreen;
	// src/js/core/mediaelement.js
	/**
	* Media Core
	*
	* This class is the foundation to create/render different media formats.
	* @class MediaElement
	*/
	var MediaElement = class {
		/**
		*
		* @param {String|Node} idOrNode
		* @param {Object} options
		* @param {Object[]} sources
		* @returns {Element|*}
		*/
		constructor(idOrNode, options, sources) {
			const t = this;
			sources = Array.isArray(sources) ? sources : null;
			t.defaults = {
				/**
				* List of the renderers to use
				* @type {String[]}
				*/
				renderers: [],
				/**
				* Name of MediaElement container
				* @type {String}
				*/
				fakeNodeName: "div",
				/**
				* The path where the icon sprite is located
				* @type {String}
				*/
				iconSprite: "mejs-controls.svg"
			};
			options = Object.assign(t.defaults, options);
			t.mediaElement = import_document.default.createElement(options.fakeNodeName);
			let id = idOrNode, error = false;
			if (typeof idOrNode === "string") t.mediaElement.originalNode = import_document.default.getElementById(idOrNode);
			else {
				t.mediaElement.originalNode = idOrNode;
				id = idOrNode.id;
			}
			if (t.mediaElement.originalNode === void 0 || t.mediaElement.originalNode === null) return null;
			t.mediaElement.options = options;
			id = id || `mejs_${Math.random().toString().slice(2)}`;
			t.mediaElement.originalNode.setAttribute("id", `${id}_from_mejs`);
			const tagName = t.mediaElement.originalNode.tagName.toLowerCase();
			if (["video", "audio"].indexOf(tagName) > -1 && !t.mediaElement.originalNode.getAttribute("preload")) t.mediaElement.originalNode.setAttribute("preload", "none");
			t.mediaElement.originalNode.setAttribute("tabindex", -1);
			t.mediaElement.originalNode.parentNode.insertBefore(t.mediaElement, t.mediaElement.originalNode);
			t.mediaElement.appendChild(t.mediaElement.originalNode);
			/**
			* Convert a non-SSL URL to BLOB to avoid issues with regular media types playing under a SSL website
			* @see https://poodll.com/ios-10-and-html5-video-and-html5-audio-on-https-sites/
			* @private
			*/
			const processURL = (url, type) => {
				if (import_window.default.location.protocol === "https:" && url.indexOf("http:") === 0 && IS_IOS && mejs.html5media.mediaTypes.indexOf(type) > -1) {
					const xhr = new XMLHttpRequest();
					xhr.onreadystatechange = function() {
						if (this.readyState === 4 && this.status === 200) {
							const blobUrl = (import_window.default.URL || import_window.default.webkitURL).createObjectURL(this.response);
							t.mediaElement.originalNode.setAttribute("src", blobUrl);
							return blobUrl;
						}
						return url;
					};
					xhr.open("GET", url);
					xhr.responseType = "blob";
					xhr.send();
				}
				return url;
			};
			let mediaFiles;
			if (sources !== null) mediaFiles = sources;
			else if (t.mediaElement.originalNode !== null) {
				mediaFiles = [];
				switch (t.mediaElement.originalNode.nodeName.toLowerCase()) {
					case "iframe":
						mediaFiles.push({
							type: "",
							src: t.mediaElement.originalNode.getAttribute("src")
						});
						break;
					case "audio":
					case "video":
						const sources = t.mediaElement.originalNode.children.length, nodeSource = t.mediaElement.originalNode.getAttribute("src");
						if (nodeSource) {
							const type = formatType(nodeSource, t.mediaElement.originalNode.getAttribute("type"));
							mediaFiles.push({
								type,
								src: processURL(nodeSource, type)
							});
						}
						for (let i = 0; i < sources; i++) {
							const n = t.mediaElement.originalNode.children[i];
							if (n.tagName.toLowerCase() === "source") {
								const src = n.getAttribute("src"), type = formatType(src, n.getAttribute("type"));
								mediaFiles.push({
									type,
									src: processURL(src, type)
								});
							}
						}
				}
			}
			t.mediaElement.id = id;
			t.mediaElement.renderers = {};
			t.mediaElement.events = {};
			t.mediaElement.promises = [];
			t.mediaElement.renderer = null;
			t.mediaElement.rendererName = null;
			/**
			* Determine whether the renderer was found or not
			*
			* @public
			* @param {String} rendererName
			* @param {Object[]} mediaFiles
			* @return {Boolean}
			*/
			t.mediaElement.changeRenderer = (rendererName, mediaFiles) => {
				const t = this, media = Object.keys(mediaFiles[0]).length > 2 ? mediaFiles[0] : mediaFiles[0].src;
				if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null && t.mediaElement.renderer.name === rendererName) {
					t.mediaElement.renderer.pause();
					t.mediaElement.renderer.show();
					t.mediaElement.renderer.setSrc(media);
					return true;
				}
				if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null) {
					t.mediaElement.renderer.pause();
					t.mediaElement.renderer.hide();
				}
				let newRenderer = t.mediaElement.renderers[rendererName], newRendererType = null;
				if (newRenderer !== void 0 && newRenderer !== null) {
					newRenderer.show();
					newRenderer.setSrc(media);
					t.mediaElement.renderer = newRenderer;
					t.mediaElement.rendererName = rendererName;
					return true;
				}
				const rendererArray = t.mediaElement.options.renderers.length ? t.mediaElement.options.renderers : renderer.order;
				for (let i = 0, total = rendererArray.length; i < total; i++) {
					const index = rendererArray[i];
					if (index === rendererName) {
						newRendererType = renderer.renderers[index];
						const renderOptions = Object.assign(newRendererType.options, t.mediaElement.options);
						newRenderer = newRendererType.create(t.mediaElement, renderOptions, mediaFiles);
						newRenderer.name = rendererName;
						t.mediaElement.renderers[newRendererType.name] = newRenderer;
						t.mediaElement.renderer = newRenderer;
						t.mediaElement.rendererName = rendererName;
						newRenderer.show();
						return true;
					}
				}
				return false;
			};
			/**
			* Set the element dimensions based on selected renderer's setSize method
			*
			* @public
			* @param {Number} width
			* @param {Number} height
			*/
			t.mediaElement.setSize = (width, height) => {
				if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null) t.mediaElement.renderer.setSize(width, height);
			};
			/**
			*
			* @public
			* @param {String} message
			* @param {Object[]} urlList
			*/
			t.mediaElement.generateError = (message, urlList) => {
				message = message || "";
				urlList = Array.isArray(urlList) ? urlList : [];
				const event = createEvent("error", t.mediaElement);
				event.message = message;
				event.urls = urlList;
				t.mediaElement.dispatchEvent(event);
				error = true;
			};
			const props = mejs.html5media.properties, methods = mejs.html5media.methods, addProperty = (obj, name, onGet, onSet) => {
				let oldValue = obj[name];
				const getFn = () => onGet.apply(obj, [oldValue]), setFn = (newValue) => {
					oldValue = onSet.apply(obj, [newValue]);
					return oldValue;
				};
				Object.defineProperty(obj, name, {
					get: getFn,
					set: setFn
				});
			}, assignGettersSetters = (propName) => {
				if (propName !== "src") {
					const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`, getFn = () => t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null && typeof t.mediaElement.renderer[`get${capName}`] === "function" ? t.mediaElement.renderer[`get${capName}`]() : null, setFn = (value) => {
						if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null && typeof t.mediaElement.renderer[`set${capName}`] === "function") t.mediaElement.renderer[`set${capName}`](value);
					};
					addProperty(t.mediaElement, propName, getFn, setFn);
					t.mediaElement[`get${capName}`] = getFn;
					t.mediaElement[`set${capName}`] = setFn;
				}
			}, getSrc = () => t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null ? t.mediaElement.renderer.getSrc() : null, setSrc = (value) => {
				const mediaFiles = [];
				if (typeof value === "string") mediaFiles.push({
					src: value,
					type: value ? getTypeFromFile(value) : ""
				});
				else if (typeof value === "object" && value.src !== void 0) {
					const src = absolutizeUrl(value.src), type = value.type, media = Object.assign(value, {
						src,
						type: (type === "" || type === null || type === void 0) && src ? getTypeFromFile(src) : type
					});
					mediaFiles.push(media);
				} else if (Array.isArray(value)) for (let i = 0, total = value.length; i < total; i++) {
					const src = absolutizeUrl(value[i].src), type = value[i].type, media = Object.assign(value[i], {
						src,
						type: (type === "" || type === null || type === void 0) && src ? getTypeFromFile(src) : type
					});
					mediaFiles.push(media);
				}
				let renderInfo = renderer.select(mediaFiles, t.mediaElement.options.renderers.length ? t.mediaElement.options.renderers : []), event;
				if (!t.mediaElement.paused && !(t.mediaElement.src == null || t.mediaElement.src === "")) {
					t.mediaElement.pause();
					event = createEvent("pause", t.mediaElement);
					t.mediaElement.dispatchEvent(event);
				}
				t.mediaElement.originalNode.src = mediaFiles[0].src || "";
				if (renderInfo === null && mediaFiles[0].src) {
					t.mediaElement.generateError("No renderer found", mediaFiles);
					return;
				}
				return !(mediaFiles[0].src == null || mediaFiles[0].src === "") ? t.mediaElement.changeRenderer(renderInfo.rendererName, mediaFiles) : null;
			}, triggerAction = (methodName, args) => {
				try {
					if (methodName === "play" && (t.mediaElement.rendererName === "native_dash" || t.mediaElement.rendererName === "native_hls" || t.mediaElement.rendererName === "vimeo_iframe")) {
						const response = t.mediaElement.renderer[methodName](args);
						if (response && typeof response.then === "function") response.catch(() => {
							if (t.mediaElement.paused) setTimeout(() => {
								const tmpResponse = t.mediaElement.renderer.play();
								if (tmpResponse !== void 0) tmpResponse.catch(() => {
									if (!t.mediaElement.renderer.paused) t.mediaElement.renderer.pause();
								});
							}, 150);
						});
						return response;
					} else return t.mediaElement.renderer[methodName](args);
				} catch (e) {
					t.mediaElement.generateError(e, mediaFiles);
					throw e;
				}
			}, assignMethods = (methodName) => {
				t.mediaElement[methodName] = (...args) => {
					if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null && typeof t.mediaElement.renderer[methodName] === "function") {
						if (t.mediaElement.promises.length) return Promise.all(t.mediaElement.promises).then(() => {
							return triggerAction(methodName, args);
						}).catch((e) => {
							t.mediaElement.generateError(e, mediaFiles);
							return Promise.reject(e);
						});
						else return triggerAction(methodName, args);
					}
					return null;
				};
			};
			addProperty(t.mediaElement, "src", getSrc, setSrc);
			t.mediaElement.getSrc = getSrc;
			t.mediaElement.setSrc = setSrc;
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			for (let i = 0, total = methods.length; i < total; i++) assignMethods(methods[i]);
			t.mediaElement.addEventListener = (eventName, callback) => {
				t.mediaElement.events[eventName] = t.mediaElement.events[eventName] || [];
				t.mediaElement.events[eventName].push(callback);
			};
			t.mediaElement.removeEventListener = (eventName, callback) => {
				if (!eventName) {
					t.mediaElement.events = {};
					return true;
				}
				const callbacks = t.mediaElement.events[eventName];
				if (!callbacks) return true;
				if (!callback) {
					t.mediaElement.events[eventName] = [];
					return true;
				}
				for (let i = 0; i < callbacks.length; i++) if (callbacks[i] === callback) {
					t.mediaElement.events[eventName].splice(i, 1);
					return true;
				}
				return false;
			};
			/**
			*
			* @param {Event} event
			*/
			t.mediaElement.dispatchEvent = (event) => {
				const callbacks = t.mediaElement.events[event.type];
				if (callbacks) for (let i = 0; i < callbacks.length; i++) callbacks[i].apply(null, [event]);
			};
			/**
			* Remove `mediaelement` completely and restore original media tag
			*/
			t.mediaElement.destroy = () => {
				const mediaElement = t.mediaElement.originalNode.cloneNode(true);
				const wrapper = t.mediaElement.parentElement;
				mediaElement.removeAttribute("id");
				mediaElement.remove();
				t.mediaElement.remove();
				wrapper.appendChild(mediaElement);
			};
			if (mediaFiles.length) t.mediaElement.src = mediaFiles;
			if (t.mediaElement.promises.length) Promise.all(t.mediaElement.promises).then(() => {
				if (t.mediaElement.options.success) t.mediaElement.options.success(t.mediaElement, t.mediaElement.originalNode);
			}).catch(() => {
				if (error && t.mediaElement.options.error) t.mediaElement.options.error(t.mediaElement, t.mediaElement.originalNode);
			});
			else {
				if (t.mediaElement.options.success) t.mediaElement.options.success(t.mediaElement, t.mediaElement.originalNode);
				if (error && t.mediaElement.options.error) t.mediaElement.options.error(t.mediaElement, t.mediaElement.originalNode);
			}
			return t.mediaElement;
		}
	};
	import_window.default.MediaElement = MediaElement;
	mejs.MediaElement = MediaElement;
	// src/js/languages/en.js
	/*!
	* This is a `i18n` language object.
	*
	* English; This can serve as a template for other languages to translate
	*
	* @author
	*   TBD
	*   Sascha Greuel (Twitter: @SoftCreatR)
	*
	* @see core/i18n.js
	*/
	var EN = {
		"mejs.plural-form": 1,
		"mejs.download-file": "Download File",
		"mejs.fullscreen": "Fullscreen",
		"mejs.play": "Play",
		"mejs.pause": "Pause",
		"mejs.time-slider": "Time Slider",
		"mejs.time-help-text": "Use Left/Right Arrow keys to advance one second, Up/Down arrows to advance ten seconds.",
		"mejs.live-broadcast": "Live Broadcast",
		"mejs.current": "Current time",
		"mejs.duration": "Total duration",
		"mejs.volume-help-text": "Use Up/Down Arrow keys to increase or decrease volume.",
		"mejs.unmute": "Unmute",
		"mejs.mute": "Mute",
		"mejs.volume-slider": "Volume Slider",
		"mejs.video-player": "Video Player",
		"mejs.audio-player": "Audio Player",
		"mejs.captions-subtitles": "Captions/Subtitles",
		"mejs.captions-chapters": "Chapters",
		"mejs.none": "None",
		"mejs.afrikaans": "Afrikaans",
		"mejs.albanian": "Albanian",
		"mejs.arabic": "Arabic",
		"mejs.belarusian": "Belarusian",
		"mejs.bulgarian": "Bulgarian",
		"mejs.catalan": "Catalan",
		"mejs.chinese": "Chinese",
		"mejs.chinese-simplified": "Chinese (Simplified)",
		"mejs.chinese-traditional": "Chinese (Traditional)",
		"mejs.croatian": "Croatian",
		"mejs.czech": "Czech",
		"mejs.danish": "Danish",
		"mejs.dutch": "Dutch",
		"mejs.english": "English",
		"mejs.estonian": "Estonian",
		"mejs.filipino": "Filipino",
		"mejs.finnish": "Finnish",
		"mejs.french": "French",
		"mejs.galician": "Galician",
		"mejs.german": "German",
		"mejs.greek": "Greek",
		"mejs.haitian-creole": "Haitian Creole",
		"mejs.hebrew": "Hebrew",
		"mejs.hindi": "Hindi",
		"mejs.hungarian": "Hungarian",
		"mejs.icelandic": "Icelandic",
		"mejs.indonesian": "Indonesian",
		"mejs.irish": "Irish",
		"mejs.italian": "Italian",
		"mejs.japanese": "Japanese",
		"mejs.korean": "Korean",
		"mejs.latvian": "Latvian",
		"mejs.lithuanian": "Lithuanian",
		"mejs.macedonian": "Macedonian",
		"mejs.malay": "Malay",
		"mejs.maltese": "Maltese",
		"mejs.norwegian": "Norwegian",
		"mejs.persian": "Persian",
		"mejs.polish": "Polish",
		"mejs.portuguese": "Portuguese",
		"mejs.romanian": "Romanian",
		"mejs.russian": "Russian",
		"mejs.serbian": "Serbian",
		"mejs.slovak": "Slovak",
		"mejs.slovenian": "Slovenian",
		"mejs.spanish": "Spanish",
		"mejs.swahili": "Swahili",
		"mejs.swedish": "Swedish",
		"mejs.tagalog": "Tagalog",
		"mejs.thai": "Thai",
		"mejs.turkish": "Turkish",
		"mejs.ukrainian": "Ukrainian",
		"mejs.vietnamese": "Vietnamese",
		"mejs.welsh": "Welsh",
		"mejs.yiddish": "Yiddish"
	};
	// src/js/core/i18n.js
	/**
	* Locale.
	*
	* This object manages translations with pluralization. Also deals with WordPress compatibility.
	* @type {Object}
	*/
	var i18n = {
		lang: "en",
		en: EN
	};
	/**
	* Language setter/getter
	*
	* @param {*} args  Can pass the language code and/or the translation strings as an Object
	* @return {string}
	*/
	i18n.language = (...args) => {
		if (args !== null && args !== void 0 && args.length) {
			if (typeof args[0] !== "string") throw new TypeError("Language code must be a string value");
			if (!/^[a-z]{2,3}((-|_)[a-z]{2})?$/i.test(args[0])) throw new TypeError("Language code must have format 2-3 letters and. optionally, hyphen, underscore followed by 2 more letters");
			i18n.lang = args[0];
			if (i18n[args[0]] === void 0) {
				args[1] = args[1] !== null && args[1] !== void 0 && typeof args[1] === "object" ? args[1] : {};
				i18n[args[0]] = !isObjectEmpty(args[1]) ? args[1] : EN;
			} else if (args[1] !== null && args[1] !== void 0 && typeof args[1] === "object") i18n[args[0]] = args[1];
		}
		return i18n.lang;
	};
	/**
	* Translate a string in the language set up (or English by default)
	*
	* @param {string} message
	* @param {number} pluralParam
	* @return {string}
	*/
	i18n.t = (message, pluralParam = null) => {
		if (typeof message === "string" && message.length) {
			let str, pluralForm;
			const language = i18n.language();
			/**
			* Modify string using algorithm to detect plural forms.
			*
			* @private
			* @see http://stackoverflow.com/questions/1353408/messageformat-in-javascript-parameters-in-localized-ui-strings
			* @param {String|String[]} input   - String or array of strings to pick the plural form
			* @param {Number} number           - Number to determine the proper plural form
			* @param {Number} form             - Number of language family to apply plural form
			* @return {String}
			*/
			const _plural = (input, number, form) => {
				if (typeof input !== "object" || typeof number !== "number" || typeof form !== "number") return input;
				return (() => {
					return [
						(...args) => args[1],
						(...args) => args[0] === 1 ? args[1] : args[2],
						(...args) => args[0] === 0 || args[0] === 1 ? args[1] : args[2],
						(...args) => {
							if (args[0] % 10 === 1 && args[0] % 100 !== 11) return args[1];
							else if (args[0] !== 0) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] === 1 || args[0] === 11) return args[1];
							else if (args[0] === 2 || args[0] === 12) return args[2];
							else if (args[0] > 2 && args[0] < 20) return args[3];
							else return args[4];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 0 || args[0] % 100 > 0 && args[0] % 100 < 20) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] % 10 === 1 && args[0] % 100 !== 11) return args[1];
							else if (args[0] % 10 >= 2 && (args[0] % 100 < 10 || args[0] % 100 >= 20)) return args[2];
							else return [3];
						},
						(...args) => {
							if (args[0] % 10 === 1 && args[0] % 100 !== 11) return args[1];
							else if (args[0] % 10 >= 2 && args[0] % 10 <= 4 && (args[0] % 100 < 10 || args[0] % 100 >= 20)) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] >= 2 && args[0] <= 4) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] % 10 >= 2 && args[0] % 10 <= 4 && (args[0] % 100 < 10 || args[0] % 100 >= 20)) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] % 100 === 1) return args[2];
							else if (args[0] % 100 === 2) return args[3];
							else if (args[0] % 100 === 3 || args[0] % 100 === 4) return args[4];
							else return args[1];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 2) return args[2];
							else if (args[0] > 2 && args[0] < 7) return args[3];
							else if (args[0] > 6 && args[0] < 11) return args[4];
							else return args[5];
						},
						(...args) => {
							if (args[0] === 0) return args[1];
							else if (args[0] === 1) return args[2];
							else if (args[0] === 2) return args[3];
							else if (args[0] % 100 >= 3 && args[0] % 100 <= 10) return args[4];
							else if (args[0] % 100 >= 11) return args[5];
							else return args[6];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 0 || args[0] % 100 > 1 && args[0] % 100 < 11) return args[2];
							else if (args[0] % 100 > 10 && args[0] % 100 < 20) return args[3];
							else return args[4];
						},
						(...args) => {
							if (args[0] % 10 === 1) return args[1];
							else if (args[0] % 10 === 2) return args[2];
							else return args[3];
						},
						(...args) => {
							return args[0] !== 11 && args[0] % 10 === 1 ? args[1] : args[2];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] % 10 >= 2 && args[0] % 10 <= 4 && (args[0] % 100 < 10 || args[0] % 100 >= 20)) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 2) return args[2];
							else if (args[0] !== 8 && args[0] !== 11) return args[3];
							else return args[4];
						},
						(...args) => {
							return args[0] === 0 ? args[1] : args[2];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 2) return args[2];
							else if (args[0] === 3) return args[3];
							else return args[4];
						},
						(...args) => {
							if (args[0] === 0) return args[1];
							else if (args[0] === 1) return args[2];
							else return args[3];
						}
					];
				})()[form].apply(null, [number].concat(input));
			};
			if (i18n[language] !== void 0) {
				str = i18n[language][message];
				if (pluralParam !== null && typeof pluralParam === "number") {
					pluralForm = i18n[language]["mejs.plural-form"];
					str = _plural.apply(null, [
						str,
						pluralParam,
						pluralForm
					]);
				}
			}
			if (!str && i18n.en) {
				str = i18n.en[message];
				if (pluralParam !== null && typeof pluralParam === "number") {
					pluralForm = i18n.en["mejs.plural-form"];
					str = _plural.apply(null, [
						str,
						pluralParam,
						pluralForm
					]);
				}
			}
			str = str || message;
			if (pluralParam !== null && typeof pluralParam === "number") str = str.replace("%1", pluralParam);
			return escapeHTML(str);
		}
		return message;
	};
	mejs.i18n = i18n;
	if (typeof mejsL10n !== "undefined") mejs.i18n.language(mejsL10n.language, mejsL10n.strings);
	// src/js/renderers/html5.js
	/**
	* Native HTML5 Renderer
	*
	* Wraps the native HTML5 <audio> or <video> tag and bubbles its properties, events, and methods up to the mediaElement.
	*/
	var HtmlMediaElement = {
		name: "html5",
		options: { prefix: "html5" },
		/**
		* Determine if a specific element type can be played with this render
		*
		* @param {String} type
		* @return {String}
		*/
		canPlayType: (type) => {
			const mediaElement = import_document.default.createElement("video");
			if (IS_ANDROID && /\/mp(3|4)$/i.test(type) || ~[
				"application/x-mpegurl",
				"vnd.apple.mpegurl",
				"audio/mpegurl",
				"audio/hls",
				"video/hls"
			].indexOf(type.toLowerCase()) && SUPPORTS_NATIVE_HLS) return "yes";
			else if (mediaElement.canPlayType) {
				if (IS_CHROME || IS_FIREFOX || IS_EDGE) return "";
				return mediaElement.canPlayType(type.toLowerCase()).replace(/no/, "");
			} else return "";
		},
		/**
		* Create the player instance and add all native events/methods/properties as possible
		*
		* @param {MediaElement} mediaElement Instance of mejs.MediaElement already created
		* @param {Object} options All the player configuration options passed through constructor
		* @param {Object[]} mediaFiles List of sources with format: {src: url, type: x/y-z}
		* @return {Object}
		*/
		create: (mediaElement, options, mediaFiles) => {
			const id = mediaElement.id + "_" + options.prefix;
			let isActive = false;
			let node = null;
			if (mediaElement.originalNode === void 0 || mediaElement.originalNode === null) {
				node = import_document.default.createElement("audio");
				mediaElement.appendChild(node);
			} else node = mediaElement.originalNode;
			node.setAttribute("id", id);
			const props = mejs.html5media.properties, assignGettersSetters = (propName) => {
				const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
				node[`get${capName}`] = () => node[propName];
				node[`set${capName}`] = (value) => {
					if (mejs.html5media.readOnlyProperties.indexOf(propName) === -1) node[propName] = value;
				};
			};
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			const events = mejs.html5media.events.concat([
				"click",
				"mouseover",
				"mouseout"
			]).filter((e) => e !== "error"), assignEvents = (eventName) => {
				node.addEventListener(eventName, (e) => {
					if (isActive) {
						const event = createEvent(e.type, e.target);
						mediaElement.dispatchEvent(event);
					}
				});
			};
			for (let i = 0, total = events.length; i < total; i++) assignEvents(events[i]);
			node.setSize = (width, height) => {
				node.style.width = `${width}px`;
				node.style.height = `${height}px`;
				return node;
			};
			node.hide = () => {
				isActive = false;
				node.style.display = "none";
				return node;
			};
			node.show = () => {
				isActive = true;
				node.style.display = "";
				return node;
			};
			let index = 0, total = mediaFiles.length;
			if (total > 0) {
				for (; index < total; index++) if (renderer.renderers[options.prefix].canPlayType(mediaFiles[index].type)) {
					node.setAttribute("src", mediaFiles[index].src);
					break;
				}
			}
			node.addEventListener("error", function(e) {
				if (e && e.target && e.target.error && e.target.error.code === 4 && isActive) {
					if (index < total && mediaFiles[index + 1] !== void 0) {
						node.src = mediaFiles[index++].src;
						node.load();
						node.play();
					} else mediaElement.generateError("Media error: Format(s) not supported or source(s) not found", mediaFiles);
				}
			});
			const event = createEvent("rendererready", node, false);
			mediaElement.originalNode.dispatchEvent(event);
			return node;
		}
	};
	import_window.default.HtmlMediaElement = mejs.HtmlMediaElement = HtmlMediaElement;
	renderer.add(HtmlMediaElement);
	// src/js/utils/dom.js
	/**
	* Most of the methods have been borrowed/adapted from https://plainjs.com/javascript,
	* except fadeIn/fadeOut (from https://github.com/DimitriMikadze/vanilla-helpers/blob/master/js/vanillaHelpers.js)
	*/
	function loadScript(url) {
		return new Promise((resolve, reject) => {
			const script = import_document.default.createElement("script");
			script.src = url;
			script.async = true;
			script.onload = () => {
				script.remove();
				resolve();
			};
			script.onerror = () => {
				script.remove();
				reject();
			};
			import_document.default.head.appendChild(script);
		});
	}
	function offset(el) {
		var rect = el.getBoundingClientRect(), scrollLeft = import_window.default.pageXOffset || import_document.default.documentElement.scrollLeft, scrollTop = import_window.default.pageYOffset || import_document.default.documentElement.scrollTop;
		return {
			top: rect.top + scrollTop,
			left: rect.left + scrollLeft
		};
	}
	var hasClassMethod;
	var addClassMethod;
	var removeClassMethod;
	if ("classList" in import_document.default.documentElement) {
		hasClassMethod = (el, className) => el.classList !== void 0 && el.classList.contains(className);
		addClassMethod = (el, className) => el.classList.add(className);
		removeClassMethod = (el, className) => el.classList.remove(className);
	} else {
		hasClassMethod = (el, className) => new RegExp("\\b" + className + "\\b").test(el.className);
		addClassMethod = (el, className) => {
			if (!hasClass(el, className)) el.className += " " + className;
		};
		removeClassMethod = (el, className) => {
			el.className = el.className.replace(new RegExp("\\b" + className + "\\b", "g"), "");
		};
	}
	var hasClass = hasClassMethod;
	var addClass = addClassMethod;
	var removeClass = removeClassMethod;
	function toggleClass(el, className) {
		hasClass(el, className) ? removeClass(el, className) : addClass(el, className);
	}
	function fadeOut(el, duration = 400, callback) {
		if (!el.style.opacity) el.style.opacity = 1;
		let start = null;
		import_window.default.requestAnimationFrame(function animate(timestamp) {
			start = start || timestamp;
			const progress = timestamp - start;
			const opacity = parseFloat(1 - progress / duration, 2);
			el.style.opacity = opacity < 0 ? 0 : opacity;
			if (progress > duration) {
				if (callback && typeof callback === "function") callback();
			} else import_window.default.requestAnimationFrame(animate);
		});
	}
	function fadeIn(el, duration = 400, callback) {
		if (!el.style.opacity) el.style.opacity = 0;
		let start = null;
		import_window.default.requestAnimationFrame(function animate(timestamp) {
			start = start || timestamp;
			const progress = timestamp - start;
			const opacity = parseFloat(progress / duration, 2);
			el.style.opacity = opacity > 1 ? 1 : opacity;
			if (progress > duration) {
				if (callback && typeof callback === "function") callback();
			} else import_window.default.requestAnimationFrame(animate);
		});
	}
	function siblings(el, filter) {
		const siblings = [];
		el = el.parentNode.firstChild;
		do
			if (!filter || filter(el)) siblings.push(el);
		while (el = el.nextSibling);
		return siblings;
	}
	function visible(elem) {
		if (elem.getClientRects !== void 0 && elem.getClientRects === "function") return !!(elem.offsetWidth || elem.offsetHeight || elem.getClientRects().length);
		return !!(elem.offsetWidth || elem.offsetHeight);
	}
	function ajax(url, dataType, success, error) {
		const xhr = import_window.default.XMLHttpRequest ? new XMLHttpRequest() : new ActiveXObject("Microsoft.XMLHTTP");
		let type = "application/x-www-form-urlencoded; charset=UTF-8", completed = false, accept = "*/".concat("*");
		switch (dataType) {
			case "text":
				type = "text/plain";
				break;
			case "json":
				type = "application/json, text/javascript";
				break;
			case "html":
				type = "text/html";
				break;
			case "xml": type = "application/xml, text/xml";
		}
		if (type !== "application/x-www-form-urlencoded") accept = `${type}, */*; q=0.01`;
		if (xhr) {
			xhr.open("GET", url, true);
			xhr.setRequestHeader("Accept", accept);
			xhr.onreadystatechange = function() {
				if (completed) return;
				if (xhr.readyState === 4) {
					if (xhr.status === 200) {
						completed = true;
						let data;
						switch (dataType) {
							case "json":
								data = JSON.parse(xhr.responseText);
								break;
							case "xml":
								data = xhr.responseXML;
								break;
							default: data = xhr.responseText;
						}
						success(data);
					} else if (typeof error === "function") error(xhr.status);
				}
			};
			xhr.send();
		}
	}
	mejs.Utils = mejs.Utils || {};
	mejs.Utils.offset = offset;
	mejs.Utils.hasClass = hasClass;
	mejs.Utils.addClass = addClass;
	mejs.Utils.removeClass = removeClass;
	mejs.Utils.toggleClass = toggleClass;
	mejs.Utils.fadeIn = fadeIn;
	mejs.Utils.fadeOut = fadeOut;
	mejs.Utils.siblings = siblings;
	mejs.Utils.visible = visible;
	mejs.Utils.ajax = ajax;
	mejs.Utils.loadScript = loadScript;
	// src/js/renderers/dash.js
	/**
	* Native M(PEG)-Dash renderer
	*
	* Uses dash.js, a reference client implementation for the playback of M(PEG)-DASH via Javascript and compliant browsers.
	* It relies on HTML5 video and MediaSource Extensions for playback.
	* This renderer integrates new events associated with mpd files.
	* @see https://github.com/Dash-Industry-Forum/dash.js
	*
	*/
	var NativeDash = {
		promise: null,
		/**
		* Create a queue to prepare the loading of an DASH source
		*
		* @param {Object} settings - an object with settings needed to load an DASH player instance
		*/
		load: (settings) => {
			if (typeof dashjs !== "undefined") NativeDash.promise = new Promise((resolve) => {
				resolve();
			}).then(() => {
				NativeDash._createPlayer(settings);
			});
			else {
				settings.options.path = typeof settings.options.path === "string" ? settings.options.path : "https://cdn.dashjs.org/latest/dash.all.min.js";
				NativeDash.promise = NativeDash.promise || loadScript(settings.options.path);
				NativeDash.promise.then(() => {
					NativeDash._createPlayer(settings);
				});
			}
			return NativeDash.promise;
		},
		/**
		* Create a new instance of DASH player and trigger a custom event to initialize it
		*
		* @param {Object} settings - an object with settings needed to instantiate DASH object
		*/
		_createPlayer: (settings) => {
			const player = dashjs.MediaPlayer().create();
			import_window.default[`__ready__${settings.id}`](player);
			return player;
		}
	};
	var DashNativeRenderer = {
		name: "native_dash",
		options: {
			prefix: "native_dash",
			dash: {
				path: "https://cdn.dashjs.org/latest/dash.all.min.js",
				debug: false,
				drm: {},
				robustnessLevel: ""
			}
		},
		/**
		* Determine if a specific element type can be played with this render
		*
		* @param {String} type
		* @return {Boolean}
		*/
		canPlayType: (type) => HAS_MSE && ["application/dash+xml"].indexOf(type.toLowerCase()) > -1,
		/**
		* Create the player instance and add all native events/methods/properties as possible
		*
		* @param {MediaElement} mediaElement Instance of mejs.MediaElement already created
		* @param {Object} options All the player configuration options passed through constructor
		* @param {Object[]} mediaFiles List of sources with format: {src: url, type: x/y-z}
		* @return {Object}
		*/
		create: (mediaElement, options, mediaFiles) => {
			const originalNode = mediaElement.originalNode, id = mediaElement.id + "_" + options.prefix, autoplay = originalNode.autoplay, children = originalNode.children;
			let node = null, dashPlayer = null;
			originalNode.removeAttribute("type");
			for (let i = 0, total = children.length; i < total; i++) children[i].removeAttribute("type");
			node = originalNode.cloneNode(true);
			options = Object.assign(options, mediaElement.options);
			const props = mejs.html5media.properties, events = mejs.html5media.events.concat([
				"click",
				"mouseover",
				"mouseout"
			]).filter((e) => e !== "error"), attachNativeEvents = (e) => {
				const event = createEvent(e.type, mediaElement);
				mediaElement.dispatchEvent(event);
			}, assignGettersSetters = (propName) => {
				const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
				node[`get${capName}`] = () => dashPlayer !== null ? node[propName] : null;
				node[`set${capName}`] = (value) => {
					if (mejs.html5media.readOnlyProperties.indexOf(propName) === -1) {
						if (propName === "src") {
							const source = typeof value === "object" && value.src ? value.src : value;
							node[propName] = source;
							if (dashPlayer !== null) {
								dashPlayer.reset();
								for (let i = 0, total = events.length; i < total; i++) node.removeEventListener(events[i], attachNativeEvents);
								dashPlayer = NativeDash._createPlayer({
									options: options.dash,
									id
								});
								if (value && typeof value === "object" && typeof value.drm === "object") {
									dashPlayer.setProtectionData(value.drm);
									if (isString(options.dash.robustnessLevel) && options.dash.robustnessLevel) dashPlayer.getProtectionController().setRobustnessLevel(options.dash.robustnessLevel);
								}
								dashPlayer.attachSource(source);
								if (autoplay) dashPlayer.play();
							}
						} else node[propName] = value;
					}
				};
			};
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			import_window.default["__ready__" + id] = (_dashPlayer) => {
				mediaElement.dashPlayer = dashPlayer = _dashPlayer;
				const dashEvents = dashjs.MediaPlayer.events, assignEvents = (eventName) => {
					if (eventName === "loadedmetadata") {
						dashPlayer.initialize();
						dashPlayer.attachView(node);
						dashPlayer.setAutoPlay(false);
						if (typeof options.dash.drm === "object" && !mejs.Utils.isObjectEmpty(options.dash.drm)) {
							dashPlayer.setProtectionData(options.dash.drm);
							if (isString(options.dash.robustnessLevel) && options.dash.robustnessLevel) dashPlayer.getProtectionController().setRobustnessLevel(options.dash.robustnessLevel);
						}
						dashPlayer.attachSource(node.getSrc());
					}
					node.addEventListener(eventName, attachNativeEvents);
				};
				for (let i = 0, total = events.length; i < total; i++) assignEvents(events[i]);
				/**
				* Custom M(PEG)-DASH events
				*
				* These events can be attached to the original node using addEventListener and the name of the event,
				* not using dashjs.MediaPlayer.events object
				* @see http://cdn.dashjs.org/latest/jsdoc/MediaPlayerEvents.html
				*/
				const assignMdashEvents = (e) => {
					if (e.type.toLowerCase() === "error") {
						mediaElement.generateError(e.message, node.src);
						console.error(e);
					} else {
						const event = createEvent(e.type, mediaElement);
						event.data = e;
						mediaElement.dispatchEvent(event);
					}
				};
				for (const eventType in dashEvents) if (Object.prototype.hasOwnProperty.call(dashEvents, eventType)) dashPlayer.on(dashEvents[eventType], (e) => assignMdashEvents(e));
			};
			if (mediaFiles && mediaFiles.length > 0) {
				for (let i = 0, total = mediaFiles.length; i < total; i++) if (renderer.renderers[options.prefix].canPlayType(mediaFiles[i].type)) {
					node.setAttribute("src", mediaFiles[i].src);
					if (typeof mediaFiles[i].drm !== "undefined") options.dash.drm = mediaFiles[i].drm;
					break;
				}
			}
			node.setAttribute("id", id);
			originalNode.parentNode.insertBefore(node, originalNode);
			originalNode.autoplay = false;
			originalNode.style.display = "none";
			node.setSize = (width, height) => {
				node.style.width = `${width}px`;
				node.style.height = `${height}px`;
				return node;
			};
			node.hide = () => {
				node.pause();
				node.style.display = "none";
				return node;
			};
			node.show = () => {
				node.style.display = "";
				return node;
			};
			node.destroy = () => {
				if (dashPlayer !== null) dashPlayer.reset();
			};
			const event = createEvent("rendererready", node, false);
			mediaElement.originalNode.dispatchEvent(event);
			mediaElement.promises.push(NativeDash.load({
				options: options.dash,
				id
			}));
			return node;
		}
	};
	/**
	* Register Native M(PEG)-Dash type based on URL structure
	*
	*/
	typeChecks.push((url) => ~url.toLowerCase().indexOf(".mpd") ? "application/dash+xml" : null);
	renderer.add(DashNativeRenderer);
	// src/js/renderers/hls.js
	/**
	* Native HLS renderer
	*
	* Uses DailyMotion's hls.js, which is a JavaScript library which implements an HTTP Live Streaming client.
	* It relies on HTML5 video and MediaSource Extensions for playback.
	* @see https://github.com/video-dev/hls.js
	*
	*/
	var NativeHls = {
		promise: null,
		/**
		* Create a queue to prepare the loading of an HLS source
		*
		* @param {Object} settings - an object with settings needed to load an HLS player instance
		*/
		load: (settings) => {
			if (typeof Hls !== "undefined") NativeHls.promise = new Promise((resolve) => {
				resolve();
			}).then(() => {
				NativeHls._createPlayer(settings);
			});
			else {
				settings.options.path = typeof settings.options.path === "string" ? settings.options.path : "https://cdn.jsdelivr.net/npm/hls.js@latest";
				NativeHls.promise = NativeHls.promise || loadScript(settings.options.path);
				NativeHls.promise.then(() => {
					NativeHls._createPlayer(settings);
				});
			}
			return NativeHls.promise;
		},
		/**
		* Create a new instance of HLS player and trigger a custom event to initialize it
		*
		* @param {Object} settings - an object with settings needed to instantiate HLS object
		* @return {Hls}
		*/
		_createPlayer: (settings) => {
			const player = new Hls(settings.options);
			import_window.default[`__ready__${settings.id}`](player);
			return player;
		}
	};
	var HlsNativeRenderer = {
		name: "native_hls",
		options: {
			prefix: "native_hls",
			hls: {
				path: "https://cdn.jsdelivr.net/npm/hls.js@latest",
				autoStartLoad: false,
				debug: false
			}
		},
		/**
		* Determine if a specific element type can be played with this render
		*
		* @param {String} type
		* @return {Boolean}
		*/
		canPlayType: (type) => HAS_MSE && [
			"application/x-mpegurl",
			"application/vnd.apple.mpegurl",
			"audio/mpegurl",
			"audio/hls",
			"video/hls"
		].indexOf(type.toLowerCase()) > -1,
		/**
		* Create the player instance and add all native events/methods/properties as possible
		*
		* @param {MediaElement} mediaElement Instance of mejs.MediaElement already created
		* @param {Object} options All the player configuration options passed through constructor
		* @param {Object[]} mediaFiles List of sources with format: {src: url, type: x/y-z}
		* @return {Object}
		*/
		create: (mediaElement, options, mediaFiles) => {
			const originalNode = mediaElement.originalNode, id = mediaElement.id + "_" + options.prefix, preload = originalNode.getAttribute("preload"), autoplay = originalNode.autoplay;
			let hlsPlayer = null, node = null, index = 0, total = mediaFiles.length;
			node = originalNode.cloneNode(true);
			options = Object.assign(options, mediaElement.options);
			options.hls.autoStartLoad = preload && preload !== "none" || autoplay;
			const props = mejs.html5media.properties, events = mejs.html5media.events.concat([
				"click",
				"mouseover",
				"mouseout"
			]).filter((e) => e !== "error"), attachNativeEvents = (e) => {
				const event = createEvent(e.type, mediaElement);
				mediaElement.dispatchEvent(event);
			}, assignGettersSetters = (propName) => {
				const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
				node[`get${capName}`] = () => hlsPlayer !== null ? node[propName] : null;
				node[`set${capName}`] = (value) => {
					if (mejs.html5media.readOnlyProperties.indexOf(propName) === -1) {
						if (propName === "src") {
							node[propName] = typeof value === "object" && value.src ? value.src : value;
							if (hlsPlayer !== null) {
								hlsPlayer.destroy();
								for (let i = 0, total = events.length; i < total; i++) node.removeEventListener(events[i], attachNativeEvents);
								hlsPlayer = NativeHls._createPlayer({
									options: options.hls,
									id
								});
								hlsPlayer.loadSource(value);
								hlsPlayer.attachMedia(node);
							}
						} else node[propName] = value;
					}
				};
			};
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			import_window.default["__ready__" + id] = (_hlsPlayer) => {
				mediaElement.hlsPlayer = hlsPlayer = _hlsPlayer;
				const hlsEvents = Hls.Events, assignEvents = (eventName) => {
					if (eventName === "loadedmetadata") {
						const url = mediaElement.originalNode.src;
						hlsPlayer.detachMedia();
						hlsPlayer.loadSource(url);
						hlsPlayer.attachMedia(node);
					}
					node.addEventListener(eventName, attachNativeEvents);
				};
				for (let i = 0, total = events.length; i < total; i++) assignEvents(events[i]);
				/**
				* Custom HLS events
				*
				* These events can be attached to the original node using addEventListener and the name of the event,
				* not using Hls.Events object
				* @see https://github.com/video-dev/hls.js/blob/master/src/events.js
				* @see https://github.com/video-dev/hls.js/blob/master/src/errors.js
				* @see https://github.com/video-dev/hls.js/blob/master/doc/API.md#runtime-events
				* @see https://github.com/video-dev/hls.js/blob/master/doc/API.md#errors
				*/
				let recoverDecodingErrorDate, recoverSwapAudioCodecDate;
				const assignHlsEvents = function(name, data) {
					if (name === "hlsError") {
						console.warn(data);
						data = data[1];
						if (data.fatal) {
							switch (data.type) {
								case "mediaError":
									const now = (/* @__PURE__ */ new Date()).getTime();
									if (!recoverDecodingErrorDate || now - recoverDecodingErrorDate > 3e3) {
										recoverDecodingErrorDate = (/* @__PURE__ */ new Date()).getTime();
										hlsPlayer.recoverMediaError();
									} else if (!recoverSwapAudioCodecDate || now - recoverSwapAudioCodecDate > 3e3) {
										recoverSwapAudioCodecDate = (/* @__PURE__ */ new Date()).getTime();
										console.warn("Attempting to swap Audio Codec and recover from media error");
										hlsPlayer.swapAudioCodec();
										hlsPlayer.recoverMediaError();
									} else {
										const message = "Cannot recover, last media error recovery failed";
										mediaElement.generateError(message, node.src);
										console.error(message);
									}
									break;
								case "networkError":
									if (data.details === "manifestLoadError") {
										if (index < total && mediaFiles[index + 1] !== void 0) {
											node.setSrc(mediaFiles[index++].src);
											node.load();
											node.play();
										} else {
											const message = "Network error";
											mediaElement.generateError(message, mediaFiles);
											console.error(message);
										}
									} else {
										const message = "Network error";
										mediaElement.generateError(message, mediaFiles);
										console.error(message);
									}
									break;
								default: hlsPlayer.destroy();
							}
							return;
						}
					}
					const event = createEvent(name, mediaElement);
					event.data = data;
					mediaElement.dispatchEvent(event);
				};
				for (const eventType in hlsEvents) if (Object.prototype.hasOwnProperty.call(hlsEvents, eventType)) hlsPlayer.on(hlsEvents[eventType], (...args) => assignHlsEvents(hlsEvents[eventType], args));
			};
			if (total > 0) {
				for (; index < total; index++) if (renderer.renderers[options.prefix].canPlayType(mediaFiles[index].type)) {
					node.setAttribute("src", mediaFiles[index].src);
					break;
				}
			}
			if (preload !== "auto" && !autoplay) {
				node.addEventListener("play", () => {
					if (hlsPlayer !== null) hlsPlayer.startLoad();
				});
				node.addEventListener("pause", () => {
					if (hlsPlayer !== null) hlsPlayer.stopLoad();
				});
			}
			node.setAttribute("id", id);
			originalNode.parentNode.insertBefore(node, originalNode);
			originalNode.autoplay = false;
			originalNode.style.display = "none";
			node.setSize = (width, height) => {
				node.style.width = `${width}px`;
				node.style.height = `${height}px`;
				return node;
			};
			node.hide = () => {
				node.pause();
				node.style.display = "none";
				return node;
			};
			node.show = () => {
				node.style.display = "";
				return node;
			};
			node.destroy = () => {
				if (hlsPlayer !== null) {
					hlsPlayer.stopLoad();
					hlsPlayer.destroy();
				}
			};
			const event = createEvent("rendererready", node, false);
			mediaElement.originalNode.dispatchEvent(event);
			mediaElement.promises.push(NativeHls.load({
				options: options.hls,
				id
			}));
			return node;
		}
	};
	/**
	* Register Native HLS type based on URL structure
	*
	*/
	typeChecks.push((url) => ~url.toLowerCase().indexOf(".m3u8") ? "application/x-mpegURL" : null);
	renderer.add(HlsNativeRenderer);
	// src/js/renderers/youtube.js
	/**
	* YouTube renderer
	*
	* Uses <iframe> approach and uses YouTube API to manipulate it.
	* Note: IE6-7 don't have postMessage so don't support <iframe> API, and IE8 doesn't fire the onReady event,
	* so it doesn't work - not sure if Google problem or not.
	* @see https://developers.google.com/youtube/iframe_api_reference
	*/
	var YouTubeApi = {
		/**
		* @type {Boolean}
		*/
		isIframeStarted: false,
		/**
		* @type {Boolean}
		*/
		isIframeLoaded: false,
		/**
		* @type {Array}
		*/
		iframeQueue: [],
		/**
		* Create a queue to prepare the creation of <iframe>
		*
		* @param {Object} settings - an object with settings needed to create <iframe>
		*/
		enqueueIframe: (settings) => {
			YouTubeApi.isLoaded = typeof YT !== "undefined" && YT.loaded;
			if (YouTubeApi.isLoaded) YouTubeApi.createIframe(settings);
			else {
				YouTubeApi.loadIframeApi();
				YouTubeApi.iframeQueue.push(settings);
			}
		},
		/**
		* Load YouTube API script on the header of the document
		*
		*/
		loadIframeApi: () => {
			if (!YouTubeApi.isIframeStarted) {
				loadScript("https://www.youtube.com/player_api");
				YouTubeApi.isIframeStarted = true;
			}
		},
		/**
		* Process queue of YouTube <iframe> element creation
		*
		*/
		iFrameReady: () => {
			YouTubeApi.isLoaded = true;
			YouTubeApi.isIframeLoaded = true;
			while (YouTubeApi.iframeQueue.length > 0) {
				const settings = YouTubeApi.iframeQueue.pop();
				YouTubeApi.createIframe(settings);
			}
		},
		/**
		* Create a new instance of YouTube API player and trigger a custom event to initialize it
		*
		* @param {Object} settings - an object with settings needed to create <iframe>
		*/
		createIframe: (settings) => {
			return new YT.Player(settings.containerId, settings);
		},
		/**
		* Extract ID from YouTube's URL to be loaded through API
		* Valid URL format(s):
		* - http://www.youtube.com/watch?feature=player_embedded&v=yyWWXSwtPP0
		* - http://www.youtube.com/v/VIDEO_ID?version=3
		* - http://youtu.be/Djd6tPrxc08
		* - http://www.youtube-nocookie.com/watch?feature=player_embedded&v=yyWWXSwtPP0
		* - https://youtube.com/watch?v=1XwU8H6e8Ts
		*
		* @param {String} url
		* @return {string}
		*/
		getYouTubeId: (url) => {
			let youTubeId = "";
			if (url.indexOf("?") > 0) {
				youTubeId = YouTubeApi.getYouTubeIdFromParam(url);
				if (youTubeId === "") youTubeId = YouTubeApi.getYouTubeIdFromUrl(url);
			} else youTubeId = YouTubeApi.getYouTubeIdFromUrl(url);
			youTubeId = youTubeId.substring(youTubeId.lastIndexOf("/") + 1).split("?");
			return youTubeId[0];
		},
		/**
		* Get ID from URL with format: http://www.youtube.com/watch?feature=player_embedded&v=yyWWXSwtPP0
		*
		* @param {String} url
		* @returns {string}
		*/
		getYouTubeIdFromParam: (url) => {
			if (url === void 0 || url === null || !url.trim().length) return null;
			const parameters = url.split("?")[1].split("&");
			let youTubeId = "";
			for (let i = 0, total = parameters.length; i < total; i++) {
				const paramParts = parameters[i].split("=");
				if (paramParts[0] === "v") {
					youTubeId = paramParts[1];
					break;
				}
			}
			return youTubeId;
		},
		/**
		* Get ID from URL with formats
		*  - http://www.youtube.com/v/VIDEO_ID?version=3
		*  - http://youtu.be/Djd6tPrxc08
		* @param {String} url
		* @return {?String}
		*/
		getYouTubeIdFromUrl: (url) => {
			if (url === void 0 || url === null || !url.trim().length) return null;
			url = url.split("?")[0];
			return url.substring(url.lastIndexOf("/") + 1);
		},
		/**
		* Inject `no-cookie` element to URL. Only works with format: http://www.youtube.com/v/VIDEO_ID?version=3
		* @param {String} url
		* @return {?String}
		*/
		getYouTubeNoCookieUrl: (url) => {
			if (url === void 0 || url === null || !url.trim().length || url.indexOf("//www.youtube") === -1) return url;
			const parts = url.split("/");
			parts[2] = parts[2].replace(".com", "-nocookie.com");
			return parts.join("/");
		}
	};
	var YouTubeIframeRenderer = {
		name: "youtube_iframe",
		options: {
			prefix: "youtube_iframe",
			/**
			* Custom configuration for YouTube player
			*
			* @see https://developers.google.com/youtube/player_parameters#Parameters
			* @type {Object}
			*/
			youtube: {
				autoplay: 0,
				controls: 0,
				disablekb: 1,
				end: 0,
				loop: 0,
				modestbranding: 0,
				playsinline: 0,
				rel: 0,
				showinfo: 0,
				start: 0,
				iv_load_policy: 3,
				nocookie: false,
				imageQuality: null
			}
		},
		/**
		* Determine if a specific element type can be played with this render
		*
		* @param {String} type
		* @return {Boolean}
		*/
		canPlayType: (type) => ~["video/youtube", "video/x-youtube"].indexOf(type.toLowerCase()),
		/**
		* Create the player instance and add all native events/methods/properties as possible
		*
		* @param {MediaElement} mediaElement Instance of mejs.MediaElement already created
		* @param {Object} options All the player configuration options passed through constructor
		* @param {Object[]} mediaFiles List of sources with format: {src: url, type: x/y-z}
		* @return {Object}
		*/
		create: (mediaElement, options, mediaFiles) => {
			const youtube = {}, apiStack = [], readyState = 4;
			let youTubeApi = null, paused = true, ended = false, youTubeIframe = null, volume = 1;
			youtube.options = options;
			youtube.id = mediaElement.id + "_" + options.prefix;
			youtube.mediaElement = mediaElement;
			const props = mejs.html5media.properties, assignGettersSetters = (propName) => {
				const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
				youtube[`get${capName}`] = () => {
					if (youTubeApi !== null) {
						const value = null;
						switch (propName) {
							case "currentTime": return youTubeApi.getCurrentTime();
							case "duration": return youTubeApi.getDuration();
							case "volume":
								volume = youTubeApi.getVolume() / 100;
								return volume;
							case "playbackRate": return youTubeApi.getPlaybackRate();
							case "paused": return paused;
							case "ended": return ended;
							case "muted": return youTubeApi.isMuted();
							case "buffered":
								const percentLoaded = youTubeApi.getVideoLoadedFraction(), duration = youTubeApi.getDuration();
								return {
									start: () => {
										return 0;
									},
									end: () => {
										return percentLoaded * duration;
									},
									length: 1
								};
							case "src": return youTubeApi.getVideoUrl();
							case "readyState": return readyState;
						}
						return value;
					} else return null;
				};
				youtube[`set${capName}`] = (value) => {
					if (youTubeApi !== null) switch (propName) {
						case "src":
							const url = typeof value === "string" ? value : value[0].src, videoId = YouTubeApi.getYouTubeId(url);
							if (mediaElement.originalNode.autoplay) youTubeApi.loadVideoById(videoId);
							else youTubeApi.cueVideoById(videoId);
							break;
						case "currentTime":
							youTubeApi.seekTo(value);
							break;
						case "muted":
							if (value) youTubeApi.mute();
							else youTubeApi.unMute();
							setTimeout(() => {
								const event = createEvent("volumechange", youtube);
								mediaElement.dispatchEvent(event);
							}, 50);
							break;
						case "volume":
							volume = value;
							youTubeApi.setVolume(value * 100);
							setTimeout(() => {
								const event = createEvent("volumechange", youtube);
								mediaElement.dispatchEvent(event);
							}, 50);
							break;
						case "playbackRate":
							youTubeApi.setPlaybackRate(value);
							setTimeout(() => {
								const event = createEvent("ratechange", youtube);
								mediaElement.dispatchEvent(event);
							}, 50);
							break;
						case "readyState":
							const event = createEvent("canplay", youtube);
							mediaElement.dispatchEvent(event);
					}
					else apiStack.push({
						type: "set",
						propName,
						value
					});
				};
			};
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			const methods = mejs.html5media.methods, assignMethods = (methodName) => {
				youtube[methodName] = () => {
					if (youTubeApi !== null) switch (methodName) {
						case "play":
							paused = false;
							return youTubeApi.playVideo();
						case "pause":
							paused = true;
							return youTubeApi.pauseVideo();
						case "load": return null;
					}
					else apiStack.push({
						type: "call",
						methodName
					});
				};
			};
			for (let i = 0, total = methods.length; i < total; i++) assignMethods(methods[i]);
			/**
			* Generate custom errors for YouTube based on the API specifications
			*
			* @see https://developers.google.com/youtube/iframe_api_reference#onError
			* @param {Object} error
			*/
			const errorHandler = (error) => {
				let message = "";
				switch (error.data) {
					case 2:
						message = "The request contains an invalid parameter value. Verify that video ID has 11 characters and that contains no invalid characters, such as exclamation points or asterisks.";
						break;
					case 5:
						message = "The requested content cannot be played in an HTML5 player or another error related to the HTML5 player has occurred.";
						break;
					case 100:
						message = "The video requested was not found. Either video has been removed or has been marked as private.";
						break;
					case 101:
					case 105:
						message = "The owner of the requested video does not allow it to be played in embedded players.";
						break;
					default: message = "Unknown error.";
				}
				mediaElement.generateError(`Code ${error.data}: ${message}`, mediaFiles);
			};
			const youtubeContainer = import_document.default.createElement("div");
			youtubeContainer.id = youtube.id;
			if (youtube.options.youtube.nocookie) mediaElement.originalNode.src = YouTubeApi.getYouTubeNoCookieUrl(mediaFiles[0].src);
			mediaElement.originalNode.parentNode.insertBefore(youtubeContainer, mediaElement.originalNode);
			mediaElement.originalNode.style.display = "none";
			const isAudio = mediaElement.originalNode.tagName.toLowerCase() === "audio", height = isAudio ? "1" : mediaElement.originalNode.height, width = isAudio ? "1" : mediaElement.originalNode.width, videoId = YouTubeApi.getYouTubeId(mediaFiles[0].src), youtubeSettings = {
				id: youtube.id,
				containerId: youtubeContainer.id,
				videoId,
				height,
				width,
				host: youtube.options.youtube && youtube.options.youtube.nocookie ? "https://www.youtube-nocookie.com" : void 0,
				playerVars: Object.assign({
					controls: 0,
					rel: 0,
					disablekb: 1,
					showinfo: 0,
					modestbranding: 0,
					html5: 1,
					iv_load_policy: 3
				}, youtube.options.youtube),
				origin: import_window.default.location.host,
				events: {
					onReady: (e) => {
						mediaElement.youTubeApi = youTubeApi = e.target;
						mediaElement.youTubeState = {
							paused: true,
							ended: false
						};
						if (apiStack.length) for (let i = 0, total = apiStack.length; i < total; i++) {
							const stackItem = apiStack[i];
							if (stackItem.type === "set") {
								const propName = stackItem.propName, capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
								youtube[`set${capName}`](stackItem.value);
							} else if (stackItem.type === "call") youtube[stackItem.methodName]();
						}
						youTubeIframe = youTubeApi.getIframe();
						if (mediaElement.originalNode.muted) youTubeApi.mute();
						const events = ["mouseover", "mouseout"], assignEvents = (e) => {
							const newEvent = createEvent(e.type, youtube);
							mediaElement.dispatchEvent(newEvent);
						};
						for (let i = 0, total = events.length; i < total; i++) youTubeIframe.addEventListener(events[i], assignEvents, false);
						const initEvents = [
							"rendererready",
							"loadedmetadata",
							"loadeddata",
							"canplay"
						];
						for (let i = 0, total = initEvents.length; i < total; i++) {
							const event = createEvent(initEvents[i], youtube, true);
							mediaElement.dispatchEvent(event);
						}
					},
					onStateChange: (e) => {
						let events = [];
						switch (e.data) {
							case -1:
								events = ["loadedmetadata"];
								paused = true;
								ended = false;
								break;
							case 0:
								events = ["ended"];
								paused = false;
								ended = !youtube.options.youtube.loop;
								if (!youtube.options.youtube.loop) youtube.stopInterval();
								break;
							case 1:
								events = ["play", "playing"];
								paused = false;
								ended = false;
								youtube.startInterval();
								break;
							case 2:
								events = ["pause"];
								paused = true;
								ended = false;
								youtube.stopInterval();
								break;
							case 3:
								events = ["progress"];
								ended = false;
								break;
							case 5:
								events = [
									"loadeddata",
									"loadedmetadata",
									"canplay"
								];
								paused = true;
								ended = false;
						}
						for (let i = 0, total = events.length; i < total; i++) {
							const event = createEvent(events[i], youtube);
							mediaElement.dispatchEvent(event);
						}
					},
					onError: (e) => errorHandler(e)
				}
			};
			if (isAudio || mediaElement.originalNode.hasAttribute("playsinline")) youtubeSettings.playerVars.playsinline = 1;
			if (mediaElement.originalNode.controls) youtubeSettings.playerVars.controls = 1;
			if (mediaElement.originalNode.autoplay) youtubeSettings.playerVars.autoplay = 1;
			if (mediaElement.originalNode.loop) youtubeSettings.playerVars.loop = 1;
			if ((youtubeSettings.playerVars.loop && parseInt(youtubeSettings.playerVars.loop, 10) === 1 || mediaElement.originalNode.src.indexOf("loop=") > -1) && !youtubeSettings.playerVars.playlist && mediaElement.originalNode.src.indexOf("playlist=") === -1) youtubeSettings.playerVars.playlist = YouTubeApi.getYouTubeId(mediaElement.originalNode.src);
			YouTubeApi.enqueueIframe(youtubeSettings);
			youtube.onEvent = (eventName, player, _youTubeState) => {
				if (_youTubeState !== null && _youTubeState !== void 0) mediaElement.youTubeState = _youTubeState;
			};
			youtube.setSize = (width, height) => {
				if (youTubeApi !== null) youTubeApi.setSize(width, height);
			};
			youtube.hide = () => {
				youtube.stopInterval();
				youtube.pause();
				if (youTubeIframe) youTubeIframe.style.display = "none";
			};
			youtube.show = () => {
				if (youTubeIframe) youTubeIframe.style.display = "";
			};
			youtube.destroy = () => {
				youTubeApi.destroy();
			};
			youtube.interval = null;
			youtube.startInterval = () => {
				youtube.interval = setInterval(() => {
					const event = createEvent("timeupdate", youtube);
					mediaElement.dispatchEvent(event);
				}, 250);
			};
			youtube.stopInterval = () => {
				if (youtube.interval) clearInterval(youtube.interval);
			};
			youtube.getPosterUrl = () => {
				const quality = options.youtube.imageQuality, resolutions = [
					"default",
					"hqdefault",
					"mqdefault",
					"sddefault",
					"maxresdefault"
				], id = YouTubeApi.getYouTubeId(mediaElement.originalNode.src);
				return quality && resolutions.indexOf(quality) > -1 && id ? `https://img.youtube.com/vi/${id}/${quality}.jpg` : "";
			};
			return youtube;
		}
	};
	import_window.default.onYouTubePlayerAPIReady = () => {
		YouTubeApi.iFrameReady();
	};
	typeChecks.push((url) => /\/\/(www\.youtube|youtu\.?be)/i.test(url) ? "video/x-youtube" : null);
	renderer.add(YouTubeIframeRenderer);
})();
