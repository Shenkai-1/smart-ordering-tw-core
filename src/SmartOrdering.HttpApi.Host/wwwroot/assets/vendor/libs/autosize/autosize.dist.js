/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory();
	else if(typeof define === 'function' && define.amd)
		define([], factory);
	else {
		var a = factory();
		for(var i in a) (typeof exports === 'object' ? exports : root)[i] = a[i];
	}
})(self, () => {
return /******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./node_modules/autosize/dist/autosize.esm.js":
/*!****************************************************!*\
  !*** ./node_modules/autosize/dist/autosize.esm.js ***!
  \****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\nvar e=new Map;function t(t){var o=e.get(t);o&&o.destroy()}function o(t){var o=e.get(t);o&&o.update()}var r=null;\"undefined\"==typeof window?((r=function(e){return e}).destroy=function(e){return e},r.update=function(e){return e}):((r=function(t,o){return t&&Array.prototype.forEach.call(t.length?t:[t],function(t){return function(t){if(t&&t.nodeName&&\"TEXTAREA\"===t.nodeName&&!e.has(t)){var o,r=null,n=window.getComputedStyle(t),i=(o=t.value,function(){a({testForHeightReduction:\"\"===o||!t.value.startsWith(o),restoreTextAlign:null}),o=t.value}),l=function(o){t.removeEventListener(\"autosize:destroy\",l),t.removeEventListener(\"autosize:update\",s),t.removeEventListener(\"input\",i),window.removeEventListener(\"resize\",s),Object.keys(o).forEach(function(e){return t.style[e]=o[e]}),e.delete(t)}.bind(t,{height:t.style.height,resize:t.style.resize,textAlign:t.style.textAlign,overflowY:t.style.overflowY,overflowX:t.style.overflowX,wordWrap:t.style.wordWrap});t.addEventListener(\"autosize:destroy\",l),t.addEventListener(\"autosize:update\",s),t.addEventListener(\"input\",i),window.addEventListener(\"resize\",s),t.style.overflowX=\"hidden\",t.style.wordWrap=\"break-word\",e.set(t,{destroy:l,update:s}),s()}function a(e){var o,i,l=e.restoreTextAlign,s=void 0===l?null:l,d=e.testForHeightReduction,u=void 0===d||d,c=n.overflowY;if(0!==t.scrollHeight&&(\"vertical\"===n.resize?t.style.resize=\"none\":\"both\"===n.resize&&(t.style.resize=\"horizontal\"),u&&(o=function(e){for(var t=[];e&&e.parentNode&&e.parentNode instanceof Element;)e.parentNode.scrollTop&&t.push([e.parentNode,e.parentNode.scrollTop]),e=e.parentNode;return function(){return t.forEach(function(e){var t=e[0],o=e[1];t.style.scrollBehavior=\"auto\",t.scrollTop=o,t.style.scrollBehavior=null})}}(t),t.style.height=\"\"),i=\"content-box\"===n.boxSizing?t.scrollHeight-(parseFloat(n.paddingTop)+parseFloat(n.paddingBottom)):t.scrollHeight+parseFloat(n.borderTopWidth)+parseFloat(n.borderBottomWidth),\"none\"!==n.maxHeight&&i>parseFloat(n.maxHeight)?(\"hidden\"===n.overflowY&&(t.style.overflow=\"scroll\"),i=parseFloat(n.maxHeight)):\"hidden\"!==n.overflowY&&(t.style.overflow=\"hidden\"),t.style.height=i+\"px\",s&&(t.style.textAlign=s),o&&o(),r!==i&&(t.dispatchEvent(new Event(\"autosize:resized\",{bubbles:!0})),r=i),c!==n.overflow&&!s)){var v=n.textAlign;\"hidden\"===n.overflow&&(t.style.textAlign=\"start\"===v?\"end\":\"start\"),a({restoreTextAlign:v,testForHeightReduction:!0})}}function s(){a({testForHeightReduction:!0,restoreTextAlign:null})}}(t)}),t}).destroy=function(e){return e&&Array.prototype.forEach.call(e.length?e:[e],t),e},r.update=function(e){return e&&Array.prototype.forEach.call(e.length?e:[e],o),e});var n=r;/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (n);\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiLi9ub2RlX21vZHVsZXMvYXV0b3NpemUvZGlzdC9hdXRvc2l6ZS5lc20uanMiLCJtYXBwaW5ncyI6Ijs7OztBQUFBLGNBQWMsY0FBYyxlQUFlLGVBQWUsY0FBYyxlQUFlLGNBQWMsV0FBVywyQ0FBMkMsU0FBUyxzQkFBc0IsU0FBUyxzQkFBc0IsU0FBUyxvQkFBb0Isa0VBQWtFLG1CQUFtQixzREFBc0Qsa0VBQWtFLEdBQUcsNEVBQTRFLFlBQVksZ0JBQWdCLGtNQUFrTSx1QkFBdUIsY0FBYyxTQUFTLDBKQUEwSixFQUFFLHFOQUFxTixtQkFBbUIsTUFBTSxjQUFjLDBHQUEwRyx1SUFBdUksYUFBYSxpREFBaUQsc0ZBQXNGLGtCQUFrQiw2QkFBNkIsa0JBQWtCLHdFQUF3RSxHQUFHLHVlQUF1ZSxXQUFXLDZCQUE2QixrQkFBa0Isd0VBQXdFLDZDQUE2QyxHQUFHLGFBQWEsR0FBRyxnREFBZ0QsR0FBRyxJQUFJLElBQUksc0JBQXNCLDJEQUEyRCxzQkFBc0IsMkRBQTJELEVBQUUsUUFBUSxpRUFBZSxDQUFDLEVBQUMiLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly9zbWFydG9yZGVyaW5nLWJhY2tvZmZpY2UvLi9ub2RlX21vZHVsZXMvYXV0b3NpemUvZGlzdC9hdXRvc2l6ZS5lc20uanM/NzU4MyJdLCJzb3VyY2VzQ29udGVudCI6WyJ2YXIgZT1uZXcgTWFwO2Z1bmN0aW9uIHQodCl7dmFyIG89ZS5nZXQodCk7byYmby5kZXN0cm95KCl9ZnVuY3Rpb24gbyh0KXt2YXIgbz1lLmdldCh0KTtvJiZvLnVwZGF0ZSgpfXZhciByPW51bGw7XCJ1bmRlZmluZWRcIj09dHlwZW9mIHdpbmRvdz8oKHI9ZnVuY3Rpb24oZSl7cmV0dXJuIGV9KS5kZXN0cm95PWZ1bmN0aW9uKGUpe3JldHVybiBlfSxyLnVwZGF0ZT1mdW5jdGlvbihlKXtyZXR1cm4gZX0pOigocj1mdW5jdGlvbih0LG8pe3JldHVybiB0JiZBcnJheS5wcm90b3R5cGUuZm9yRWFjaC5jYWxsKHQubGVuZ3RoP3Q6W3RdLGZ1bmN0aW9uKHQpe3JldHVybiBmdW5jdGlvbih0KXtpZih0JiZ0Lm5vZGVOYW1lJiZcIlRFWFRBUkVBXCI9PT10Lm5vZGVOYW1lJiYhZS5oYXModCkpe3ZhciBvLHI9bnVsbCxuPXdpbmRvdy5nZXRDb21wdXRlZFN0eWxlKHQpLGk9KG89dC52YWx1ZSxmdW5jdGlvbigpe2Eoe3Rlc3RGb3JIZWlnaHRSZWR1Y3Rpb246XCJcIj09PW98fCF0LnZhbHVlLnN0YXJ0c1dpdGgobykscmVzdG9yZVRleHRBbGlnbjpudWxsfSksbz10LnZhbHVlfSksbD1mdW5jdGlvbihvKXt0LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhdXRvc2l6ZTpkZXN0cm95XCIsbCksdC5yZW1vdmVFdmVudExpc3RlbmVyKFwiYXV0b3NpemU6dXBkYXRlXCIscyksdC5yZW1vdmVFdmVudExpc3RlbmVyKFwiaW5wdXRcIixpKSx3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcihcInJlc2l6ZVwiLHMpLE9iamVjdC5rZXlzKG8pLmZvckVhY2goZnVuY3Rpb24oZSl7cmV0dXJuIHQuc3R5bGVbZV09b1tlXX0pLGUuZGVsZXRlKHQpfS5iaW5kKHQse2hlaWdodDp0LnN0eWxlLmhlaWdodCxyZXNpemU6dC5zdHlsZS5yZXNpemUsdGV4dEFsaWduOnQuc3R5bGUudGV4dEFsaWduLG92ZXJmbG93WTp0LnN0eWxlLm92ZXJmbG93WSxvdmVyZmxvd1g6dC5zdHlsZS5vdmVyZmxvd1gsd29yZFdyYXA6dC5zdHlsZS53b3JkV3JhcH0pO3QuYWRkRXZlbnRMaXN0ZW5lcihcImF1dG9zaXplOmRlc3Ryb3lcIixsKSx0LmFkZEV2ZW50TGlzdGVuZXIoXCJhdXRvc2l6ZTp1cGRhdGVcIixzKSx0LmFkZEV2ZW50TGlzdGVuZXIoXCJpbnB1dFwiLGkpLHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicmVzaXplXCIscyksdC5zdHlsZS5vdmVyZmxvd1g9XCJoaWRkZW5cIix0LnN0eWxlLndvcmRXcmFwPVwiYnJlYWstd29yZFwiLGUuc2V0KHQse2Rlc3Ryb3k6bCx1cGRhdGU6c30pLHMoKX1mdW5jdGlvbiBhKGUpe3ZhciBvLGksbD1lLnJlc3RvcmVUZXh0QWxpZ24scz12b2lkIDA9PT1sP251bGw6bCxkPWUudGVzdEZvckhlaWdodFJlZHVjdGlvbix1PXZvaWQgMD09PWR8fGQsYz1uLm92ZXJmbG93WTtpZigwIT09dC5zY3JvbGxIZWlnaHQmJihcInZlcnRpY2FsXCI9PT1uLnJlc2l6ZT90LnN0eWxlLnJlc2l6ZT1cIm5vbmVcIjpcImJvdGhcIj09PW4ucmVzaXplJiYodC5zdHlsZS5yZXNpemU9XCJob3Jpem9udGFsXCIpLHUmJihvPWZ1bmN0aW9uKGUpe2Zvcih2YXIgdD1bXTtlJiZlLnBhcmVudE5vZGUmJmUucGFyZW50Tm9kZSBpbnN0YW5jZW9mIEVsZW1lbnQ7KWUucGFyZW50Tm9kZS5zY3JvbGxUb3AmJnQucHVzaChbZS5wYXJlbnROb2RlLGUucGFyZW50Tm9kZS5zY3JvbGxUb3BdKSxlPWUucGFyZW50Tm9kZTtyZXR1cm4gZnVuY3Rpb24oKXtyZXR1cm4gdC5mb3JFYWNoKGZ1bmN0aW9uKGUpe3ZhciB0PWVbMF0sbz1lWzFdO3Quc3R5bGUuc2Nyb2xsQmVoYXZpb3I9XCJhdXRvXCIsdC5zY3JvbGxUb3A9byx0LnN0eWxlLnNjcm9sbEJlaGF2aW9yPW51bGx9KX19KHQpLHQuc3R5bGUuaGVpZ2h0PVwiXCIpLGk9XCJjb250ZW50LWJveFwiPT09bi5ib3hTaXppbmc/dC5zY3JvbGxIZWlnaHQtKHBhcnNlRmxvYXQobi5wYWRkaW5nVG9wKStwYXJzZUZsb2F0KG4ucGFkZGluZ0JvdHRvbSkpOnQuc2Nyb2xsSGVpZ2h0K3BhcnNlRmxvYXQobi5ib3JkZXJUb3BXaWR0aCkrcGFyc2VGbG9hdChuLmJvcmRlckJvdHRvbVdpZHRoKSxcIm5vbmVcIiE9PW4ubWF4SGVpZ2h0JiZpPnBhcnNlRmxvYXQobi5tYXhIZWlnaHQpPyhcImhpZGRlblwiPT09bi5vdmVyZmxvd1kmJih0LnN0eWxlLm92ZXJmbG93PVwic2Nyb2xsXCIpLGk9cGFyc2VGbG9hdChuLm1heEhlaWdodCkpOlwiaGlkZGVuXCIhPT1uLm92ZXJmbG93WSYmKHQuc3R5bGUub3ZlcmZsb3c9XCJoaWRkZW5cIiksdC5zdHlsZS5oZWlnaHQ9aStcInB4XCIscyYmKHQuc3R5bGUudGV4dEFsaWduPXMpLG8mJm8oKSxyIT09aSYmKHQuZGlzcGF0Y2hFdmVudChuZXcgRXZlbnQoXCJhdXRvc2l6ZTpyZXNpemVkXCIse2J1YmJsZXM6ITB9KSkscj1pKSxjIT09bi5vdmVyZmxvdyYmIXMpKXt2YXIgdj1uLnRleHRBbGlnbjtcImhpZGRlblwiPT09bi5vdmVyZmxvdyYmKHQuc3R5bGUudGV4dEFsaWduPVwic3RhcnRcIj09PXY/XCJlbmRcIjpcInN0YXJ0XCIpLGEoe3Jlc3RvcmVUZXh0QWxpZ246dix0ZXN0Rm9ySGVpZ2h0UmVkdWN0aW9uOiEwfSl9fWZ1bmN0aW9uIHMoKXthKHt0ZXN0Rm9ySGVpZ2h0UmVkdWN0aW9uOiEwLHJlc3RvcmVUZXh0QWxpZ246bnVsbH0pfX0odCl9KSx0fSkuZGVzdHJveT1mdW5jdGlvbihlKXtyZXR1cm4gZSYmQXJyYXkucHJvdG90eXBlLmZvckVhY2guY2FsbChlLmxlbmd0aD9lOltlXSx0KSxlfSxyLnVwZGF0ZT1mdW5jdGlvbihlKXtyZXR1cm4gZSYmQXJyYXkucHJvdG90eXBlLmZvckVhY2guY2FsbChlLmxlbmd0aD9lOltlXSxvKSxlfSk7dmFyIG49cjtleHBvcnQgZGVmYXVsdCBuO1xuIl0sIm5hbWVzIjpbXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///./node_modules/autosize/dist/autosize.esm.js\n");

/***/ }),

/***/ "./wwwroot/assets/vendor/libs/autosize/autosize.js":
/*!*********************************************************!*\
  !*** ./wwwroot/assets/vendor/libs/autosize/autosize.js ***!
  \*********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   autosize: () => (/* reexport safe */ autosize__WEBPACK_IMPORTED_MODULE_0__[\"default\"])\n/* harmony export */ });\n/* harmony import */ var autosize__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! autosize */ \"./node_modules/autosize/dist/autosize.esm.js\");\n\ntry {\n  window.autosize = autosize__WEBPACK_IMPORTED_MODULE_0__[\"default\"];\n} catch (e) {}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiLi93d3dyb290L2Fzc2V0cy92ZW5kb3IvbGlicy9hdXRvc2l6ZS9hdXRvc2l6ZS5qcyIsIm1hcHBpbmdzIjoiOzs7OztBQUFnQztBQUVoQyxJQUFJO0VBQ0ZDLE1BQU0sQ0FBQ0QsUUFBUSxHQUFHQSxnREFBUTtBQUM1QixDQUFDLENBQUMsT0FBT0UsQ0FBQyxFQUFFLENBQUMiLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly9zbWFydG9yZGVyaW5nLWJhY2tvZmZpY2UvLi93d3dyb290L2Fzc2V0cy92ZW5kb3IvbGlicy9hdXRvc2l6ZS9hdXRvc2l6ZS5qcz9hNjFkIl0sInNvdXJjZXNDb250ZW50IjpbImltcG9ydCBhdXRvc2l6ZSBmcm9tICdhdXRvc2l6ZSc7XG5cbnRyeSB7XG4gIHdpbmRvdy5hdXRvc2l6ZSA9IGF1dG9zaXplO1xufSBjYXRjaCAoZSkge31cblxuZXhwb3J0IHsgYXV0b3NpemUgfTtcbiJdLCJuYW1lcyI6WyJhdXRvc2l6ZSIsIndpbmRvdyIsImUiXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///./wwwroot/assets/vendor/libs/autosize/autosize.js\n");

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval-source-map devtool is used.
/******/ 	var __webpack_exports__ = __webpack_require__("./wwwroot/assets/vendor/libs/autosize/autosize.js");
/******/ 	
/******/ 	return __webpack_exports__;
/******/ })()
;
});