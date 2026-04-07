// runtime can't be in strict mode because a global variable is assign and maybe created.
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
(self["webpackChunk_N_E"] = self["webpackChunk_N_E"] || []).push([["instrumentation"],{

/***/ "(instrument)/./src/instrumentation.ts":
/*!********************************!*\
  !*** ./src/instrumentation.ts ***!
  \********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   register: () => (/* binding */ register)\n/* harmony export */ });\nasync function register() {\n    // Fix broken localStorage polyfill injected by the environment\n    if (typeof localStorage !== \"undefined\" && typeof localStorage.getItem !== \"function\") {\n        const store = {};\n        Object.defineProperty(globalThis, \"localStorage\", {\n            value: {\n                getItem: (key)=>store[key] ?? null,\n                setItem: (key, value)=>{\n                    store[key] = value;\n                },\n                removeItem: (key)=>{\n                    delete store[key];\n                },\n                clear: ()=>{\n                    Object.keys(store).forEach((k)=>delete store[k]);\n                },\n                key: (index)=>Object.keys(store)[index] ?? null,\n                get length () {\n                    return Object.keys(store).length;\n                }\n            },\n            writable: true,\n            configurable: true\n        });\n    }\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGluc3RydW1lbnQpLy4vc3JjL2luc3RydW1lbnRhdGlvbi50cyIsIm1hcHBpbmdzIjoiOzs7O0FBQU8sZUFBZUE7SUFDcEIsK0RBQStEO0lBQy9ELElBQ0UsT0FBT0MsaUJBQWlCLGVBQ3hCLE9BQU9BLGFBQWFDLE9BQU8sS0FBSyxZQUNoQztRQUNBLE1BQU1DLFFBQWdDLENBQUM7UUFDdkNDLE9BQU9DLGNBQWMsQ0FBQ0MsWUFBWSxnQkFBZ0I7WUFDaERDLE9BQU87Z0JBQ0xMLFNBQVMsQ0FBQ00sTUFBZ0JMLEtBQUssQ0FBQ0ssSUFBSSxJQUFJO2dCQUN4Q0MsU0FBUyxDQUFDRCxLQUFhRDtvQkFDckJKLEtBQUssQ0FBQ0ssSUFBSSxHQUFHRDtnQkFDZjtnQkFDQUcsWUFBWSxDQUFDRjtvQkFDWCxPQUFPTCxLQUFLLENBQUNLLElBQUk7Z0JBQ25CO2dCQUNBRyxPQUFPO29CQUNMUCxPQUFPUSxJQUFJLENBQUNULE9BQU9VLE9BQU8sQ0FBQyxDQUFDQyxJQUFNLE9BQU9YLEtBQUssQ0FBQ1csRUFBRTtnQkFDbkQ7Z0JBQ0FOLEtBQUssQ0FBQ08sUUFBa0JYLE9BQU9RLElBQUksQ0FBQ1QsTUFBTSxDQUFDWSxNQUFNLElBQUk7Z0JBQ3JELElBQUlDLFVBQVM7b0JBQ1gsT0FBT1osT0FBT1EsSUFBSSxDQUFDVCxPQUFPYSxNQUFNO2dCQUNsQztZQUNGO1lBQ0FDLFVBQVU7WUFDVkMsY0FBYztRQUNoQjtJQUNGO0FBQ0YiLCJzb3VyY2VzIjpbIi9Vc2Vycy9vd2VuY2Fubm9uL251dHJpd2lzZS9zcmMvaW5zdHJ1bWVudGF0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbImV4cG9ydCBhc3luYyBmdW5jdGlvbiByZWdpc3RlcigpIHtcbiAgLy8gRml4IGJyb2tlbiBsb2NhbFN0b3JhZ2UgcG9seWZpbGwgaW5qZWN0ZWQgYnkgdGhlIGVudmlyb25tZW50XG4gIGlmIChcbiAgICB0eXBlb2YgbG9jYWxTdG9yYWdlICE9PSBcInVuZGVmaW5lZFwiICYmXG4gICAgdHlwZW9mIGxvY2FsU3RvcmFnZS5nZXRJdGVtICE9PSBcImZ1bmN0aW9uXCJcbiAgKSB7XG4gICAgY29uc3Qgc3RvcmU6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcbiAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoZ2xvYmFsVGhpcywgXCJsb2NhbFN0b3JhZ2VcIiwge1xuICAgICAgdmFsdWU6IHtcbiAgICAgICAgZ2V0SXRlbTogKGtleTogc3RyaW5nKSA9PiBzdG9yZVtrZXldID8/IG51bGwsXG4gICAgICAgIHNldEl0ZW06IChrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZykgPT4ge1xuICAgICAgICAgIHN0b3JlW2tleV0gPSB2YWx1ZTtcbiAgICAgICAgfSxcbiAgICAgICAgcmVtb3ZlSXRlbTogKGtleTogc3RyaW5nKSA9PiB7XG4gICAgICAgICAgZGVsZXRlIHN0b3JlW2tleV07XG4gICAgICAgIH0sXG4gICAgICAgIGNsZWFyOiAoKSA9PiB7XG4gICAgICAgICAgT2JqZWN0LmtleXMoc3RvcmUpLmZvckVhY2goKGspID0+IGRlbGV0ZSBzdG9yZVtrXSk7XG4gICAgICAgIH0sXG4gICAgICAgIGtleTogKGluZGV4OiBudW1iZXIpID0+IE9iamVjdC5rZXlzKHN0b3JlKVtpbmRleF0gPz8gbnVsbCxcbiAgICAgICAgZ2V0IGxlbmd0aCgpIHtcbiAgICAgICAgICByZXR1cm4gT2JqZWN0LmtleXMoc3RvcmUpLmxlbmd0aDtcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB3cml0YWJsZTogdHJ1ZSxcbiAgICAgIGNvbmZpZ3VyYWJsZTogdHJ1ZSxcbiAgICB9KTtcbiAgfVxufVxuIl0sIm5hbWVzIjpbInJlZ2lzdGVyIiwibG9jYWxTdG9yYWdlIiwiZ2V0SXRlbSIsInN0b3JlIiwiT2JqZWN0IiwiZGVmaW5lUHJvcGVydHkiLCJnbG9iYWxUaGlzIiwidmFsdWUiLCJrZXkiLCJzZXRJdGVtIiwicmVtb3ZlSXRlbSIsImNsZWFyIiwia2V5cyIsImZvckVhY2giLCJrIiwiaW5kZXgiLCJsZW5ndGgiLCJ3cml0YWJsZSIsImNvbmZpZ3VyYWJsZSJdLCJpZ25vcmVMaXN0IjpbXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///(instrument)/./src/instrumentation.ts\n");

/***/ })

},
/******/ __webpack_require__ => { // webpackRuntimeModules
/******/ var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
/******/ var __webpack_exports__ = (__webpack_exec__("(instrument)/./src/instrumentation.ts"));
/******/ (_ENTRIES = typeof _ENTRIES === "undefined" ? {} : _ENTRIES).middleware_instrumentation = __webpack_exports__;
/******/ }
]);