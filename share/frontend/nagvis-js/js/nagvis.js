/*****************************************************************************
 *
 * nagvis.js - Some NagVis function which are used in NagVis frontend
 *
 * Copyright (c) 2004-2016 NagVis Project (Contact: info@nagvis.org)
 *
 * License:
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 2 as
 * published by the Free Software Foundation.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 675 Mass Ave, Cambridge, MA 02139, USA.
 *
 *****************************************************************************/

/**
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */

/* Comments for jslint */
// eslint-disable-next-line no-redeclare
/*global document, location, navigator, window, setTimeout, ActiveXObject */
// eslint-disable-next-line no-redeclare
/*global XMLHttpRequest, alert */

/*jslint evil: true, */

/* Initiate global vars which are set later in the parsed HTML */
let oWorkerProperties, oGeneralProperties, oRotationProperties;
let oViewProperties;
// eslint-disable-next-line prefer-const
let oPageProperties = {};
let oFileAges;
let oStatusMessageTimer;
const oMapObjects = {};
const regexCache = {};

// Initialize and define some other basic vars
// eslint-disable-next-line prefer-const -- reassigned in frontend.js (periodicUpdateWorker)
let iNow = Math.floor(Date.parse(new Date()) / 1000);

// Define some state options
// eslint-disable-next-line prefer-const -- mutated by reference across ElementLine.js, ElementShape.js, View.js, NagVisStatefulObject.js, frontend.js
let oStates = {};

const isIE = navigator.appVersion.indexOf("MSIE") != -1;

// These vars are used to stop earlier scrollings that mess between
let crawlX = 0;
let crawlY = 0;
let crawling = 0;

// This is a dummy fucntion which is overwritten by the definition in
// the header template when it is enabled.
function getSidebarWidth() {
    return 0;
}

function date(format, timestamp) {
    // http://kevin.vanzonneveld.net
    // +   original by: Carlos R. L. Rodrigues (http://www.jsfromhell.com)
    // +      parts by: Peter-Paul Koch (http://www.quirksmode.org/js/beat.html)
    // +   improved by: Kevin van Zonneveld (http://kevin.vanzonneveld.net)
    // +   improved by: MeEtc (http://yass.meetcweb.com)
    // +   improved by: Brad Touesnard
    // +   improved by: Tim Wiel
    // +   improved by: Bryan Elliott
    //
    // +   improved by: Brett Zamir (http://brett-zamir.me)
    // +   improved by: David Randall
    // +      input by: Brett Zamir (http://brett-zamir.me)
    // +   bugfixed by: Kevin van Zonneveld (http://kevin.vanzonneveld.net)
    // +   improved by: Brett Zamir (http://brett-zamir.me)
    // +   improved by: Brett Zamir (http://brett-zamir.me)
    // +   improved by: Theriault
    // +  derived from: gettimeofday
    // +      input by: majak
    // +   bugfixed by: majak
    // +   bugfixed by: Kevin van Zonneveld (http://kevin.vanzonneveld.net)
    // +      input by: Alex
    // +   bugfixed by: Brett Zamir (http://brett-zamir.me)
    // +   improved by: Theriault
    // +   improved by: Brett Zamir (http://brett-zamir.me)
    // +   improved by: Theriault
    // +   improved by: Thomas Beaucourt (http://www.webapp.fr)
    // +   improved by: JT
    // +   improved by: Theriault
    // +   improved by: Rafał Kukawski (http://blog.kukawski.pl)
    // %        note 1: Uses global: php_js to store the default timezone
    // %        note 2: Although the function potentially allows timezone info (see notes), it currently does not set
    // %        note 2: per a timezone specified by date_default_timezone_set(). Implementers might use
    // %        note 2: this.php_js.currentTimezoneOffset and this.php_js.currentTimezoneDST set by that function
    // %        note 2: in order to adjust the dates in this function (or our other date functions!) accordingly
    // *     example 1: date('H:m:s \\m \\i\\s \\m\\o\\n\\t\\h', 1062402400);
    // *     returns 1: '09:09:40 m is month'
    // *     example 2: date('F j, Y, g:i a', 1062462400);
    // *     returns 2: 'September 2, 2003, 2:26 am'
    // *     example 3: date('Y W o', 1062462400);
    // *     returns 3: '2003 36 2003'
    // *     example 4: x = date('Y m d', (new Date()).getTime()/1000);
    // *     example 4: (x+'').length == 10 // 2009 01 09
    // *     returns 4: true
    // *     example 5: date('W', 1104534000);
    // *     returns 5: '53'
    // *     example 6: date('B t', 1104534000);
    // *     returns 6: '999 31'
    // *     example 7: date('W U', 1293750000.82); // 2010-12-31
    // *     returns 7: '52 1293750000'
    // *     example 8: date('W', 1293836400); // 2011-01-01
    // *     returns 8: '52'
    // *     example 9: date('W Y-m-d', 1293974054); // 2011-01-02
    // *     returns 9: '52 2011-01-02'
    let that = this;
    let jsdate;
    const formatChr = /\\?([a-z])/gi;
    const formatChrCb = function (t, s) {
        return f[t] ? f[t]() : s;
    };
    // Keep this here (works, but for code commented-out
    // below for file size reasons)
    //, tal= [],
    const _pad = function (n, c) {
        if ((n = n + "").length < c) {
            return new Array(++c - n.length).join("0") + n;
        } else {
            return n;
        }
    };
    const txt_words = [
        "Sun",
        "Mon",
        "Tues",
        "Wednes",
        "Thurs",
        "Fri",
        "Satur",
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
    ];
    const txt_ordin = {
        1: "st",
        2: "nd",
        3: "rd",
        21: "st",
        22: "nd",
        23: "rd",
        31: "st"
    };
    const f = {
        // Day
        d: function () {
            // Day of month w/leading 0; 01..31
            return _pad(f.j(), 2);
        },
        D: function () {
            // Shorthand day name; Mon...Sun
            return f.l().slice(0, 3);
        },
        j: function () {
            // Day of month; 1..31
            return jsdate.getDate();
        },
        l: function () {
            // Full day name; Monday...Sunday
            return txt_words[f.w()] + "day";
        },
        N: function () {
            // ISO-8601 day of week; 1[Mon]..7[Sun]
            return f.w() || 7;
        },
        S: function () {
            // Ordinal suffix for day of month; st, nd, rd, th
            return txt_ordin[f.j()] || "th";
        },
        w: function () {
            // Day of week; 0[Sun]..6[Sat]
            return jsdate.getDay();
        },
        z: function () {
            // Day of year; 0..365
            const a = new Date(f.Y(), f.n() - 1, f.j()),
                b = new Date(f.Y(), 0, 1);
            return Math.round((a - b) / 864e5) + 1;
        },

        // Week
        W: function () {
            // ISO-8601 week number
            const a = new Date(f.Y(), f.n() - 1, f.j() - f.N() + 3),
                b = new Date(a.getFullYear(), 0, 4);
            return 1 + Math.round((a - b) / 864e5 / 7);
        },

        // Month
        F: function () {
            // Full month name; January...December
            return txt_words[6 + f.n()];
        },
        m: function () {
            // Month w/leading 0; 01...12
            return _pad(f.n(), 2);
        },
        M: function () {
            // Shorthand month name; Jan...Dec
            return f.F().slice(0, 3);
        },
        n: function () {
            // Month; 1...12
            return jsdate.getMonth() + 1;
        },
        t: function () {
            // Days in month; 28...31
            return new Date(f.Y(), f.n(), 0).getDate();
        },

        // Year
        L: function () {
            // Is leap year?; 0 or 1
            return (new Date(f.Y(), 1, 29).getMonth() === 1) | 0;
        },
        o: function () {
            // ISO-8601 year
            const n = f.n(),
                W = f.W(),
                Y = f.Y();
            return Y + (n === 12 && W < 9 ? -1 : n === 1 && W > 9);
        },
        Y: function () {
            // Full year; e.g. 1980...2010
            return jsdate.getFullYear();
        },
        y: function () {
            // Last two digits of year; 00...99
            return (f.Y() + "").slice(-2);
        },

        // Time
        a: function () {
            // am or pm
            return jsdate.getHours() > 11 ? "pm" : "am";
        },
        A: function () {
            // AM or PM
            return f.a().toUpperCase();
        },
        B: function () {
            // Swatch Internet time; 000..999
            const H = jsdate.getUTCHours() * 36e2, // Hours
                i = jsdate.getUTCMinutes() * 60, // Minutes
                s = jsdate.getUTCSeconds(); // Seconds
            return _pad(Math.floor((H + i + s + 36e2) / 86.4) % 1e3, 3);
        },
        g: function () {
            // 12-Hours; 1..12
            return f.G() % 12 || 12;
        },
        G: function () {
            // 24-Hours; 0..23
            return jsdate.getHours();
        },
        h: function () {
            // 12-Hours w/leading 0; 01..12
            return _pad(f.g(), 2);
        },
        H: function () {
            // 24-Hours w/leading 0; 00..23
            return _pad(f.G(), 2);
        },
        i: function () {
            // Minutes w/leading 0; 00..59
            return _pad(jsdate.getMinutes(), 2);
        },
        s: function () {
            // Seconds w/leading 0; 00..59
            return _pad(jsdate.getSeconds(), 2);
        },
        u: function () {
            // Microseconds; 000000-999000
            return _pad(jsdate.getMilliseconds() * 1000, 6);
        },

        // Timezone
        e: function () {
            // Timezone identifier; e.g. Atlantic/Azores, ...
            // The following works, but requires inclusion of the very large
            // timezone_abbreviations_list() function.
            /*              return this.date_default_timezone_get();
             */
            throw "Not supported (see source code of date() for timezone on how to add support)";
        },
        I: function () {
            // DST observed?; 0 or 1
            // Compares Jan 1 minus Jan 1 UTC to Jul 1 minus Jul 1 UTC.
            // If they are not equal, then DST is observed.
            const a = new Date(f.Y(), 0), // Jan 1
                c = Date.UTC(f.Y(), 0), // Jan 1 UTC
                b = new Date(f.Y(), 6), // Jul 1
                d = Date.UTC(f.Y(), 6); // Jul 1 UTC
            return 0 + (a - c !== b - d);
        },
        O: function () {
            // Difference to GMT in hour format; e.g. +0200
            const a = jsdate.getTimezoneOffset();
            return (a > 0 ? "-" : "+") + _pad(Math.abs((a / 60) * 100), 4);
        },
        P: function () {
            // Difference to GMT w/colon; e.g. +02:00
            const O = f.O();
            return O.substr(0, 3) + ":" + O.substr(3, 2);
        },
        T: function () {
            // Timezone abbreviation; e.g. EST, MDT, ...
            // The following works, but requires inclusion of the very
            // large timezone_abbreviations_list() function.
            /*              var abbr = '', i = 0, os = 0, default = 0;
            if (!tal.length) {
                tal = that.timezone_abbreviations_list();
            }
            if (that.php_js && that.php_js.default_timezone) {
                default = that.php_js.default_timezone;
                for (abbr in tal) {
                    for (i=0; i < tal[abbr].length; i++) {
                        if (tal[abbr][i].timezone_id === default) {
                            return abbr.toUpperCase();
                        }
                    }
                }
            }
            for (abbr in tal) {
                for (i = 0; i < tal[abbr].length; i++) {
                    os = -jsdate.getTimezoneOffset() * 60;
                    if (tal[abbr][i].offset === os) {
                        return abbr.toUpperCase();
                    }
                }
            }
*/
            return "UTC";
        },
        Z: function () {
            // Timezone offset in seconds (-43200...50400)
            return -jsdate.getTimezoneOffset() * 60;
        },

        // Full Date/Time
        c: function () {
            // ISO-8601 date.
            return "Y-m-d\\Th:i:sP".replace(formatChr, formatChrCb);
        },
        r: function () {
            // RFC 2822
            return "D, d M Y H:i:s O".replace(formatChr, formatChrCb);
        },
        U: function () {
            // Seconds since UNIX epoch
            return (jsdate.getTime() / 1000) | 0;
        }
    };
    this.date = function (format, timestamp) {
        that = this;
        jsdate =
            typeof timestamp === "undefined"
                ? new Date() // Not provided
                : timestamp instanceof Date
                  ? new Date(timestamp) // JS Date()
                  : new Date(timestamp * 1000); // UNIX timestamp (auto-convert to int)
        return format.replace(formatChr, formatChrCb);
    };
    return this.date(format, timestamp);
}

/**
 * Update the worker counter
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function updateWorkerCounter() {
    let oWorkerCounter = document.getElementById("workerLastRunCounter");
    // write the time to refresh to header counter
    if (oWorkerCounter) {
        if (oWorkerProperties.last_run) {
            oWorkerCounter.innerHTML = date(oGeneralProperties.date_format, oWorkerProperties.last_run);
        }
    }
    oWorkerCounter = null;
    return true;
}

/**
 * Function to start the page refresh/rotation
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function rotatePage() {
    if (oRotationProperties.nextStepUrl !== "") {
        if (oRotationProperties.rotationEnabled == true) {
            window.open(oRotationProperties.nextStepUrl, "_self");
            return true;
        }
    } else {
        window.location.reload(true);
        return true;
    }
    return false;
}

/**
 * Function counts down in 1 second intervals. If nextRotationTime is smaller
 * than 0, refresh/rotate
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function rotationCountdown() {
    // Only proceed with counting when rotation is enabled and the next step time
    // has a proper value
    if (
        oRotationProperties.rotationEnabled &&
        oRotationProperties.rotationEnabled == true &&
        oRotationProperties.nextStepTime &&
        oRotationProperties.nextStepTime !== ""
    ) {
        // Countdown one second
        oRotationProperties.nextStepTime -= 1;

        if (oRotationProperties.nextStepTime <= 0) {
            return rotatePage();
        } else {
            let oRefCountHead = document.getElementById("refreshCounterHead");
            // write the time to refresh to header counter
            if (oRefCountHead) {
                oRefCountHead.innerHTML = oRotationProperties.nextStepTime;
                oRefCountHead = null;
            }

            let oRefCount = document.getElementById("refreshCounter");
            // write the time to refresh to the normal counter
            if (oRefCount) {
                oRefCount.innerHTML = oRotationProperties.nextStepTime;
                oRefCount = null;
            }
        }
    }
    return false;
}

/**
 * Function gets the value of url params
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function getUrlParam(name) {
    const name2 = name.replace("[", "\\[").replace("]", "\\]");
    const regexS = "[\\?&]" + name2 + "=([^&#]*)";
    const regex = new RegExp(regexS);
    const results = regex.exec(window.location);
    if (results === null) {
        return "";
    } else {
        return results[1];
    }
}

/**
 * Function creates a new cleaned up URL
 * - Can add/overwrite parameters
 * - Can remove parameters by adding "null" values
 */
function makeuri(addparams) {
    let tmp = window.location.href.split("?");
    const base = tmp[0];
    tmp = tmp[1].split("#");
    tmp = tmp[0].split("&");
    const len = tmp.length;
    const params = {};
    let pair = null;

    for (let i = 0; i < tmp.length; i++) {
        pair = tmp[i].split("=");

        // Skip unwanted params
        if (addparams[pair[0]] !== undefined && addparams[pair[0]] == null) continue;

        params[pair[0]] = pair[1];
    }

    // Add new params to the existing params. Overwrite duplicates
    for (const key in addparams) {
        if (addparams[key] != null) {
            params[key] = addparams[key];
        }
    }

    // Build list of key/value pairs
    const aparams = [];
    for (const key in params) {
        aparams.push(key + "=" + params[key]);
    }

    return base + "?" + aparams.join("&");
}

/**
 * Function to set the rotation switch label dynamicaly
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function setRotationLabel() {
    if (oRotationProperties.rotationEnabled == true) {
        document.getElementById("rotationStart").style.display = "none";
        document.getElementById("rotationStop").style.display = "inline";
    } else {
        document.getElementById("rotationStart").style.display = "inline";
        document.getElementById("rotationStop").style.display = "none";
    }
}

/**
 * Function to start/stop the rotation
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function switchRotation() {
    if (oRotationProperties.rotationEnabled == true) {
        oRotationProperties.rotationEnabled = false;

        setRotationLabel();
    } else {
        oRotationProperties.rotationEnabled = true;

        setRotationLabel();
    }
}

function getCurrentTime() {
    const oDate = new Date();
    let sHours = oDate.getHours();
    sHours = sHours < 10 ? "0" + sHours : sHours;
    let sMinutes = oDate.getMinutes();
    sMinutes = sMinutes < 10 ? "0" + sMinutes : sMinutes;
    let sSeconds = oDate.getSeconds();
    sSeconds = sSeconds < 10 ? "0" + sSeconds : sSeconds;

    return sHours + ":" + sMinutes + ":" + sSeconds;
}

function getRandomLowerCaseLetter() {
    return String.fromCharCode(97 + Math.round(Math.random() * 25));
}

function getRandom(min, max) {
    if (min > max) {
        return -1;
    }

    if (min == max) {
        return min;
    }

    return min + parseInt(Math.random() * (max - min + 1), 0);
}

function pageWidth() {
    let w;

    if (window.innerWidth !== null && typeof window.innerWidth !== "undefined") {
        w = window.innerWidth;
    } else if (document.documentElement && document.documentElement.clientWidth) {
        w = document.documentElement.clientWidth;
    } else if (document.body !== null) {
        w = document.body.clientWidth;
    } else {
        w = null;
    }

    return w;
}

function pageHeight() {
    let h;

    if (window.innerHeight !== null && typeof window.innerHeight !== "undefined") {
        h = window.innerHeight;
    } else if (document.documentElement && document.documentElement.clientHeight) {
        h = document.documentElement.clientHeight;
    } else if (document.body !== null) {
        h = document.body.clientHeight;
    } else {
        h = null;
    }

    return h;
}

function getScrollTop() {
    if (typeof window.pageYOffset !== "undefined") return window.pageYOffset;
    else if (typeof document.compatMode !== "undefined" && document.compatMode !== "BackCompat")
        return document.documentElement.scrollTop;
    else if (typeof document.body !== "undefined") return document.body.scrollTop;
}

function getScrollLeft() {
    if (typeof window.pageXOffset !== "undefined") return window.pageXOffset;
    else if (typeof document.compatMode != "undefined" && document.compatMode !== "BackCompat")
        return document.documentElement.scrollLeft;
    else if (typeof document.body !== "undefined") return document.body.scrollLeft;
}

/**
 * Scrolls the screen to the defined coordinates
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function scrollSlow(iTargetX, iTargetY, iSpeed) {
    const currentScrollTop = getScrollTop();
    const currentScrollLeft = getScrollLeft();
    let iMapOffsetTop;
    let scrollTop;
    let scrollLeft;

    const iStep = 10;

    iTargetX = parseInt(iTargetX);
    iTargetY = parseInt(iTargetY);

    if ((iTargetX !== crawlX || iTargetY !== crawlY) && crawlX !== 0 && crawlY !== 0) {
        crawling = 1;
    } else if (crawlX == 0 && crawlY == 0) {
        crawlX = iTargetX;
        crawlY = iTargetY;
    }

    // Get offset of the map div
    let oMap = document.getElementById("map");
    if (oMap && oMap.offsetTop) {
        iMapOffsetTop = oMap.offsetTop;
    } else {
        iMapOffsetTop = 0;
    }
    oMap = null;

    // Get measure of the screen
    const iWidth = pageWidth();
    const iHeight = pageHeight() - iMapOffsetTop;

    if (
        (iTargetY < currentScrollTop + iHeight / 2 + iStep && iTargetY >= currentScrollTop + iHeight / 2 - iStep) ||
        (currentScrollTop < iStep && iTargetY < iHeight / 2)
    ) {
        // Target is in current view
        scrollTop = 0;
    } else if (iTargetY < currentScrollTop + iHeight / 2 && currentScrollTop > iStep) {
        // Target is above current view
        scrollTop = -iStep;
    } else if (iTargetY > currentScrollTop + iHeight / 2) {
        // Target is below current view
        scrollTop = iStep;
    } else {
        eventlog("js-error", "critical", "JS-Error occured: iTargetY: " + iTargetY);
        scrollTop = 0;
    }

    if (
        (iTargetX < currentScrollLeft + iWidth / 2 + iStep && iTargetX >= currentScrollLeft + iWidth / 2 - iStep) ||
        (currentScrollLeft < iStep && iTargetX < iWidth / 2)
    ) {
        // Target is in current view
        scrollLeft = 0;
    } else if (iTargetX < currentScrollLeft + iWidth / 2 && currentScrollLeft > iStep) {
        // Target is left from current view
        scrollLeft = -iStep;
    } else if (iTargetX > currentScrollLeft + iWidth / 2) {
        // Target is right from current view
        scrollLeft = iStep;
    } else {
        eventlog("js-error", "critical", "JS-Error occured: iTargetX: " + iTargetX);
        scrollLeft = 0;
    }

    eventlog(
        "scroll",
        "debug",
        currentScrollLeft +
            " to " +
            iTargetX +
            " = " +
            scrollLeft +
            ", " +
            currentScrollTop +
            " to " +
            iTargetY +
            " = " +
            scrollTop
    );

    if ((scrollTop !== 0 || scrollLeft !== 0) && crawling == 0) {
        window.scrollBy(scrollLeft, scrollTop);
        if (currentScrollTop !== getScrollTop() || currentScrollLeft !== getScrollLeft()) {
            setTimeout(function () {
                scrollSlow(iTargetX, iTargetY, iSpeed);
            }, iSpeed);
        }
    } else {
        eventlog(
            "scroll",
            "debug",
            "No need to scroll: " + currentScrollLeft + " - " + iTargetX + ", " + currentScrollTop + " - " + iTargetY
        );
        crawlX = 0;
        crawlY = 0;
        crawling = 0;
    }
}

/**
 * escapeUrlValues
 *
 * Escapes some evil signs in the url parameters
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function escapeUrlValues(sStr) {
    if (typeof sStr === "undefined" || sStr === null || sStr === "") {
        return sStr;
    }

    sStr = new String(sStr);

    if (sStr.search("\\+") !== -1) {
        sStr = sStr.replace(/\+/g, "%2B");
    }

    if (sStr.search("&") !== -1) {
        sStr = sStr.replace(/&/g, "%26");
    }

    if (sStr.search("#") !== -1) {
        sStr = sStr.replace(/#/g, "%23");
    }

    if (sStr.search(":") !== -1) {
        sStr = sStr.replace(/:/g, "%3A");
    }

    if (sStr.search(" ") !== -1) {
        sStr = sStr.replace(/ /g, "%20");
    }

    if (sStr.search("=") !== -1) {
        sStr = sStr.replace(/=/g, "%3D");
    }

    if (sStr.search("\\?") !== -1) {
        sStr = sStr.replace(/\?/g, "%3F");
    }

    return sStr;
}

/**
 * Function to map html special characters into their html entities before
 * printing them to the screen
 */

function htmlspecialchars(sStr) {
    const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };
    if (sStr === null || sStr === undefined) return "";
    return String(sStr).replace(/[&<>"']/g, (match) => map[match]);
}

/**
 * Escapes state output (output/summary_output/perfdata) which has already been
 * pre-encoded by the server (escapeStringForJson). Neutralises HTML tags while
 * keeping the server generated <br /> line breaks and entities intact.
 *
 * "&" is not escaped, so the result is only safe in element content and in
 * quoted attributes, not in unquoted attributes or inline JS.
 */
function escapeStateOutput(sStr) {
    return (sStr || "")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/&lt;br \/&gt;/g, "<br />");
}

// Allowed tags in check output, like in Checkmk: void tags, formatting tags
// without attributes, closing tags and links. The server encodes " as &quot;
// and ' as &#145;, sanitizeLabelHtml() encodes ' as &#39;.
const g_output_tags =
    /&lt;(br|hr)(?: \/)?&gt;|&lt;(h1|h2|b|tt|i|u|nobr|pre|sup|p|li|ul|ol)&gt;|&lt;\/(h1|h2|b|tt|i|u|nobr|pre|sup|p|li|ul|ol|a)&gt;|&lt;a href=(&quot;|&#145;|&#39;)((?:(?!\4).)*)\4(?: target=(&quot;|&#145;|&#39;)((?:(?!\6).)*)\6)?&gt;/g;

const g_url_entities = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'" };

// Decodes the entities of a link URL in check output. Only entities with a
// semicolon are decoded: a browser keeps "&region=" in a URL, but a generic
// decoder would turn "&reg" into "®". Security does not depend on decoding
// like the browser: the result is checked and then written with every "&"
// escaped, so the browser gets exactly the checked string.
function decodeHtmlEntities(sStr) {
    return sStr.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(quot|amp|lt|gt|apos));/gi, (match, dec, hex, name) => {
        if (name) return g_url_entities[name.toLowerCase()];
        const codePoint = dec !== undefined ? parseInt(dec, 10) : parseInt(hex, 16);
        return codePoint > 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : "\uFFFD";
    });
}

// Percent-encodes a character of a URL. encodeURIComponent() keeps ' and
// throws on lone surrogates.
function encodeUrlChar(c) {
    if (c === "'") return "%27";
    try {
        return encodeURIComponent(c);
    } catch (e) {
        // A lone surrogate is no valid character
        return "";
    }
}

// Returns the start tag of a link in check output or null when the URL is
// not allowed. The tag contains no quotes, so it stays inert when a custom
// template puts the output into a quoted attribute.
function sanitizeOutputLink(href, target) {
    // The browser decodes entities before it looks at the URL
    // ("javascript&#58;..."), ignores leading and trailing whitespace and
    // control characters and drops tabs and newlines anywhere.
    // The server encodes ' as &#145;, which would decode to a typographic
    // quote. \uE000 marks literal &lt; and &gt;, see sanitizeStateOutput().
    href = decodeHtmlEntities(href.replace(/&#145;/g, "'").replace(/\uE000/g, ""))
        .replace(/[\t\n\r]/g, "")
        // eslint-disable-next-line no-control-regex -- matching control characters is the point
        .replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
    // Only http(s) and relative URLs. A scheme ends at the first ":" before
    // any "/", "?" or "#".
    const scheme = /^([^/?#]*):/.exec(href);
    if (scheme && !/^https?$/i.test(scheme[1])) return null;
    // Unquoted attribute value. Percent-encode everything except the URL
    // characters needed in practice: no whitespace or quotes, which would end
    // the attribute, and no "[" or "]", which would be replaced by later macro
    // passes (e.g. [perfdata] in labels) with values containing spaces.
    href = href.replace(/[^A-Za-z0-9\-._~:/?#@!$&()*+,;=%]/gu, encodeUrlChar).replace(/&/g, "&amp;");
    let html = "<a href=" + (href === "" ? "#" : href);
    if (target !== undefined) {
        target = decodeHtmlEntities(target.replace(/\uE000/g, ""));
        if (!/^[\w-]+$/.test(target)) return null;
        html += " target=" + target;
    }
    return html + " rel=noreferrer>";
}

/**
 * Escapes state output like escapeStateOutput(), but keeps simple formatting
 * tags and http(s) or relative links, the same way Checkmk does by default.
 * Tags with any other attributes stay escaped text. The kept tags are closed
 * within the output, so formatting does not leak into the rest of the
 * template, but block tags can still end an enclosing <p> of the template.
 * They contain no quotes, so the result is as safe as escapeStateOutput() in
 * element content and quoted attributes.
 */
// Tags which end an open <p>, like the HTML parser does it
const g_output_closes_p = new Set(["p", "ul", "ol", "li", "h1", "h2", "pre", "hr"]);

function sanitizeStateOutput(sStr) {
    const open = [];
    // Closes the open tags from the given index on
    const closeFrom = (index) =>
        open
            .splice(index)
            .reverse()
            .map((t) => "</" + t + ">")
            .join("");
    // Closes the last open tag of the given name and everything opened after it
    const close = (tag) => (open.includes(tag) ? closeFrom(open.lastIndexOf(tag)) : "");
    // A plugin printing "&lt;b&gt;" wants to show the text "<b>". Keep that
    // apart from the "&lt;" escapeStateOutput() produces for a real tag.
    // A private use character marks them until the tags are converted. A
    // printed "&lt;br /&gt;" has always been a line break, so it stays one.
    sStr = (sStr || "").replace(/&lt;br \/&gt;/g, "<br />").replace(/&(lt|gt);/g, "&\uE000$1;");
    const html = escapeStateOutput(sStr).replace(
        g_output_tags,
        (match, voidTag, startTag, endTag, quote, href, targetQuote, target) => {
            // The browser would end an open <p> itself and turn our </p> into
            // an extra empty paragraph
            const prefix = g_output_closes_p.has(voidTag || startTag) ? close("p") : "";
            if (voidTag) return prefix + "<" + voidTag + ">";
            if (startTag) {
                open.push(startTag);
                return prefix + "<" + startTag + ">";
            }
            if (endTag) return open.includes(endTag) ? close(endTag) : match;
            const link = sanitizeOutputLink(href, target);
            if (link === null) return match;
            // Links can not be nested, the browser would close the open one
            // and the extra </a> would close a link of the template
            const closeLink = close("a");
            open.push("a");
            return closeLink + link;
        }
    );
    return html.replace(/&\uE000(lt|gt);/g, "&$1;") + closeFrom(0);
}

/**
 * Renders the label_text of an object for inclusion into HTML. Any user who
 * may edit a map can set it, so it gets the same allowlist as check output:
 * simple formatting tags and http(s) or relative links are rendered,
 * everything else is shown as text. Entities like &nbsp; are kept.
 */
function sanitizeLabelHtml(sStr) {
    if (sStr === null || sStr === undefined) return "";
    const html = String(sStr)
        // Labels were raw HTML before, so accept the usual spellings of the
        // allowed tags: any case of the tag name and of href/target, and
        // <br/>, <hr/>. This only changes case and spaces, the allowlist below
        // still decides what is rendered.
        .replace(
            /<(\/?)(h1|h2|b|tt|i|u|nobr|pre|sup|p|li|ul|ol|a|br|hr)(?=[\s/>])/gi,
            (match, slash, tag) => "<" + slash + tag.toLowerCase()
        )
        .replace(/<(br|hr)\s*\/>/g, "<$1 />")
        .replace(/<a\s[^<>]*/g, (tag) => tag.replace(/\s(href|target)=/gi, (attr) => attr.toLowerCase()))
        // sanitizeStateOutput() expects quotes encoded like the server does it
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    return sanitizeStateOutput(html);
}

/**
 * Escapes an object derived value (e.g. [name]) for a label before
 * sanitizeLabelHtml(). Quotes get other entities than the ones
 * sanitizeLabelHtml() uses as link delimiters, so a quote in the value does
 * not end a link URL early. In the URL they are decoded and percent-encoded.
 */
function escapeLabelMacro(sStr) {
    return htmlspecialchars(sStr)
        .replace(/&quot;/g, "&#x22;")
        .replace(/&#39;/g, "&#x27;");
}

/**
 * Whether HTML in check output has to be escaped. Raw HTML allows script
 * injection, so it can only be enabled with escape_plugin_output=0 in the main
 * configuration, which only admins can edit. The
 * ESCAPE_PLUGIN_OUTPUT custom variable of a host or service (Checkmk ruleset
 * "Escape HTML in service output") can enforce escaping for single objects,
 * but can not disable it.
 */
function shallEscapePluginOutput(option, customVar) {
    if (option !== "0" && option !== 0 && option !== false) return true;
    return customVar === "1";
}

// Returns the ESCAPE_PLUGIN_OUTPUT custom variable of an object, if any
function getEscapePluginOutputVar(conf) {
    return conf && conf.custom_variables ? conf.custom_variables.ESCAPE_PLUGIN_OUTPUT : undefined;
}

/**
 * Renders check output for inclusion into HTML. Only allowlisted tags are
 * kept, unless escaping has been disabled. conf is the configuration of the
 * object the output belongs to, for its ESCAPE_PLUGIN_OUTPUT custom variable.
 */
function renderPluginOutput(sStr, conf) {
    if (sStr === null || sStr === undefined) return "";
    const option = oGeneralProperties ? oGeneralProperties.escape_plugin_output : undefined;
    const customVar = getEscapePluginOutputVar(conf);
    // The server encodes quotes as entities, which breaks quoted attributes
    // of raw HTML (&#145; even decodes to a typographic quote)
    if (!shallEscapePluginOutput(option, customVar)) return sStr.replace(/&quot;/g, '"').replace(/&#145;/g, "'");
    return sanitizeStateOutput(sStr);
}

/**
 * Function to dumping arrays/objects in javascript for debugging purposes
 * Taken from http://refactormycode.com/codes/226-recursively-dump-an-object
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function oDump(object, depth, max) {
    depth = depth || 0;
    max = max || 2;

    if (depth > max) {
        return false;
    }

    let indent = "";
    for (let i = 0; i < depth; i++) {
        indent += "  ";
    }

    let output = "";
    for (const key in object) {
        output += "\n" + indent + key + ": ";
        switch (typeof object[key]) {
            case "object":
                output += oDump(object[key], depth + 1, max);
                break;
            case "function":
                output += "function";
                break;
            default:
                output += object[key];
                break;
        }
    }
    return output;
}

/**
 * This counts the elements in an object
 */
function oLength(object) {
    let c = 0;
    for (const key in object) c++;
    return c;
}

/**
 * Detect firefox browser
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function isFirefox() {
    return navigator.userAgent.indexOf("Firefox") > -1;
}

/*
 * addDOMLoadEvent - Option schedules given javascript code to be executed after
 *                   the whole page was loaded in browser
 *
 * (c)2006 Jesse Skinner/Dean Edwards/Matthias Miller/John Resig
 * Special thanks to Dan Webb's domready.js Prototype extension
 * and Simon Willison's addLoadEvent
 *
 * For more info, see:
 * http://www.thefutureoftheweb.com/blog/adddomloadevent
 * http://dean.edwards.name/weblog/2006/06/again/
 * http://www.vivabit.com/bollocks/2006/06/21/a-dom-ready-extension-for-prototype
 * http://simon.incutio.com/archive/2004/05/26/addLoadEvent
 *
 * Hope the use here in NagVis is ok for license reasons. If not please contact me.
 * Slightly extended for NagVis
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
addDOMLoadEvent = (function () {
    // create event function stack
    const load_events = [];
    let load_timer, script, done, exec, old_onload;
    const init = function () {
        done = true;

        // kill the timer
        clearInterval(load_timer);

        // execute each function in the stack in the order they were added
        //
        // LM: This small timeout seems to be needed for chrome to have the
        // clientWidth attribute calculated which is needed by the controls
        // of the map objects.
        while ((exec = load_events.shift())) setTimeout(exec, 50);

        if (script) script.onreadystatechange = "";
    };

    return function (func) {
        // if the init function was already ran, just run this function now and stop
        if (done) return func();

        if (!load_events[0]) {
            // for Mozilla/Opera9/Chrome
            if (document.addEventListener) document.addEventListener("DOMContentLoaded", init, false);

            // for Internet Explorer
            /*@cc_on @*/
            /*@if (@_win32)
                document.write("<script id=__ie_onload defer src=><\/script>");
                script = document.getElementById("__ie_onload");
                script.onreadystatechange = function() {
                    if (this.readyState == "complete")
                        init(); // call the onload handler
                };
              @end
            @*/

            // for Safari
            if (/KHTML|WebKit|iCab/i.test(navigator.userAgent)) {
                // sniff
                load_timer = setInterval(function () {
                    if (/loaded|complete/.test(document.readyState)) init(); // call the onload handler
                }, 10);
            }

            // for other browsers set the window.onload, but also execute the old window.onload
            old_onload = window.onload;
            window.onload = function () {
                init();
                if (old_onload) old_onload();
            };
        }

        load_events.push(func);
    };
})();

/**
 * Handles javascript errors in the browser. It sends some entry to the frontend
 * eventlog. It also displays an error box to the user.
 * It returns true to let the browser also handle the error.
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function handleJSError(sMsg, sUrl, iLine) {
    if (!isset(sUrl)) sUrl = "<Empty URL>";

    // Log to javascript eventlog
    eventlog("js-error", "critical", "JS-Error occured: " + sMsg + " " + sUrl + " (" + iLine + ")");

    frontendMessage({
        type: "error",
        title: "Error: Javascript Error",
        message: "Javascript error occured:\n " + sMsg + " " + sUrl + " (" + iLine + ")"
    });
    return false;
}

function handleException(e) {
    let msg = e.name + ": " + e.message;
    if (e.stack) msg += "<br><code>" + e.stack + "</code>";
    handleJSError(msg, e.fileName, e.lineNumber);
}

// Enable javascript error handler
try {
    window.onerror = handleJSError;
} catch (er) {} // eslint-disable-line no-empty

/**
 * Cross browser mapper to add an event to an object
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function addEvent(obj, type, fn) {
    if (obj.addEventListener) {
        obj.addEventListener(type, fn, false);
    } else if (obj.attachEvent) {
        obj.attachEvent("on" + type, fn);
    }
}

// Same as above but inverse. Removes registered events
function removeEvent(obj, type, fn) {
    if (obj.removeEventListener) {
        obj.removeEventListener(type, fn, false);
    } else if (obj.detachEvent) {
        obj.detachEvent("on" + type, fn);
    }
}

function preventDefaultEvents(event) {
    if (event.preventDefault) event.preventDefault();
    else event.returnValue = false;
    if (event.stopPropagation) event.stopPropagation();
    return false;
}

/**
 * Displays a system status message
 *
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
function displayStatusMessage(msg, type, hold) {
    const iMessageTime = 5000;

    let oMessage = document.getElementById("statusMessage");

    // Initialize when not yet done
    if (!oMessage) {
        oMessage = document.createElement("div");
        oMessage.setAttribute("id", "statusMessage");
        if (isIE) oMessage.style.filter = "alpha(opacity=85)";

        document.body.appendChild(oMessage);
    }

    // When there is another timer clear it
    if (oStatusMessageTimer) {
        clearTimeout(oStatusMessageTimer);
    }

    let cont = msg;
    if (type) {
        cont = '<div class="' + type + '">' + cont + "</div>";
    }

    oMessage.innerHTML = cont;
    oMessage.style.display = "block";

    if (type != "loading") {
        oMessage.onmousedown = function () {
            hideStatusMessage();
            return true;
        };
    }

    if (!hold) {
        oStatusMessageTimer = window.setTimeout(function () {
            hideStatusMessage();
        }, iMessageTime);
    }

    oMessage = null;
}

// make a message row disapear
function hideStatusMessage() {
    const oMessage = document.getElementById("statusMessage");

    // Only hide when initialized
    if (oMessage) {
        oMessage.style.display = "none";
        oMessage.onmousedown = null;
    }
}

/**
 * Creates a html box on the map. Used by textbox objects, labels and line labels
 *
 * @return  Object  Returns the div object of the textbox
 * @author  Lars Michelsen <lm@larsmichelsen.com>
 */
function renderNagVisTextbox(id, bgColor, borderColor, x, y, z, w, h, text, customStyle, scale) {
    const oLabelDiv = document.createElement("div");
    oLabelDiv.setAttribute("id", id);
    oLabelDiv.className = "box";
    oLabelDiv.style.background = bgColor;
    oLabelDiv.style.borderColor = borderColor;

    oLabelDiv.style.left = x + "px";
    oLabelDiv.style.top = y + "px";

    if (w && w !== "" && w !== "auto") oLabelDiv.style.width = addZoomFactor(w) + "px";

    if (h && h !== "" && h !== "auto") oLabelDiv.style.height = addZoomFactor(h) + "px";

    oLabelDiv.style.zIndex = parseInt(z) + 1;

    if (scale) {
        oLabelDiv.style.transform = `scale(${scale})`;
        oLabelDiv.dataset.theScale = scale;
    }

    /**
     * IE workaround: The transparent for the color is not enough. The border
     * has really to be hidden.
     */
    if (borderColor == "transparent") oLabelDiv.style.borderStyle = "none";
    else oLabelDiv.style.borderStyle = "solid";

    // Create span for text and add label text
    let oLabelSpan = null;
    if (oLabelDiv.childNodes.length == 0) oLabelSpan = document.createElement("span");
    else oLabelSpan = oLabelDiv.childNodes[0];

    // Setting custom style if someone wants the textbox to be
    // styled.
    //
    // The problem here is that the custom style is given as content of the
    // HTML style attribute. But that can not be applied easily using plain
    // JS. So parse the string and apply the options manually.
    if (customStyle && customStyle !== "") {
        // Split up the coustom style string to apply the attributes
        let aStyle = customStyle.split(";");
        for (const i in aStyle) {
            if (typeof aStyle[i] !== "string") continue;
            let aOpt = aStyle[i].split(":");

            if (aOpt[0] && aOpt[0] != "" && aOpt[1] && aOpt[1] != "") {
                let sKey = aOpt[0].replace(/(-[a-zA-Z])/g, "$1");

                const regex = /(-[a-zA-Z])/;
                const result = regex.exec(aOpt[0]);

                if (result !== null) {
                    for (let i = 1; i < result.length; i++) {
                        const fixed = result[i].replace("-", "").toUpperCase();
                        sKey = sKey.replace(result[i], fixed);
                    }
                }

                oLabelSpan.style[sKey] = aOpt[1];
            }
            aOpt = null;
        }
        aStyle = null;
    }

    const a_regex = /<a href="([^"]*)".*>.*<\/a>/g;
    const a_match = a_regex.exec(text);
    const a_schema = a_match ? a_match[1].split(":")[0] : null;
    const allowed_url_schemas = ["http", "https"];
    if (!a_schema || allowed_url_schemas.includes(a_schema)) {
        oLabelSpan.innerHTML = text;
        executeJS(oLabelSpan);
    } else {
        eventlog("renderNagVisTextbox", "critical", "Disallowed link schema in textbox: " + a_match[1]);
    }

    oLabelDiv.appendChild(oLabelSpan);

    // Take zoom factor into account
    if (isZoomed()) {
        oLabelDiv.width = addZoomFactor(oLabelDiv.width);
        oLabelDiv.height = addZoomFactor(oLabelDiv.height);

        let fontSize = getEffectiveStyle(oLabelSpan, "font-size");
        if (fontSize === null) {
            eventlog("renderNagVisTextbox", "critical", "Unable to fetch font-size attribute for textbox");
        } else {
            // Only take zoom into account if the fontSize is set in px
            if (fontSize.indexOf("px") !== -1) {
                fontSize = parseFloat(fontSize.replace("px", ""));
                oLabelSpan.style.fontSize = addZoomFactor(fontSize) + "px";
            } else {
                eventlog(
                    "renderNagVisTextbox",
                    "critical",
                    "Zoom: Can not handle this font-size declaration (" + fontSize + ")"
                );
            }
        }
    }

    oLabelSpan = null;
    return oLabelDiv;
}

/**
 * Scales a hex color down/up
 *
 * @return  String  New and maybe scaled hex code
 * @author  Lars Michelsen <lm@larsmichelsen.com>
 */
function lightenColor(code, rD, gD, bD) {
    let r = parseInt(code.substring(1, 3), 16);
    let g = parseInt(code.substring(3, 5), 16);
    let b = parseInt(code.substring(5, 7), 16);

    r += rD;
    if (r > 255) r = 255;
    if (r < 0) r = 0;
    g += gD;
    if (g > 255) g = 255;
    if (g < 0) g = 0;
    b += bD;
    if (b > 255) b = 255;
    if (b < 0) b = 0;

    code = r.length < 2 ? "0" + r.toString(16) : r.toString(16);
    code += g.length < 2 ? "0" + g.toString(16) : g.toString(16);
    code += b.length < 2 ? "0" + b.toString(16) : b.toString(16);

    return "#" + code.toUpperCase();
}

/**
 * Handles regular expressions in NagVis js frontend (including regex cache)
 *
 * @author  Lars Michelsen <lm@larsmichelsen.com>
 */
function getRegEx(n, exp, mod) {
    if (typeof regexCache[n] !== "undefined") return regexCache[n];
    else if (mod !== undefined) {
        regexCache[n + "-" + mod] = new RegExp(exp, mod);
        return regexCache[n + "-" + mod];
    } else {
        regexCache[n] = new RegExp(exp);
        return regexCache[n];
    }
}

/**
 * Sends a user option to the server using an async json request
 *
 * @author  Lars Michelsen <lm@larsmichelsen.com>
 */
function storeUserOption(key, value) {
    // Set in current page
    oUserProperties[key] = value;

    // And send to server
    call_ajax(
        oGeneralProperties.path_server +
            "?mod=User&act=setOption&" +
            "opts[" +
            escapeUrlValues(key) +
            "]=" +
            escapeUrlValues(value),
        {
            decode_json: false
        }
    );
}

/**
 * Checks if a variable is set
 *
 * @author  Lars Michelsen <lm@larsmichelsen.com>
 */
function isset(v) {
    return typeof v !== "undefined" && v !== null;
}

/**
 * Checks if a variable is an integer
 *
 * @author  Lars Michelsen <lm@larsmichelsen.com>
 */
function isInt(v) {
    return parseFloat(v) == parseInt(v) && !isNaN(v);
}

/**
 * Checks if a variable is a float
 */
function isFloat(v) {
    return parseFloat(v) == v && !isNaN(v);
}

/**
 * Helper to parse px values from dom to numbers
 *
 * @author  Lars Michelsen <lm@larsmichelsen.com>
 */
function pxToInt(v) {
    return parseInt(v.replace("px", ""));
}

// It's a bit problematic to detect relative coords because there is no
// 100% save way to detect relative coords. On the worldmap there may be
// coordinates that have a huge offset value (e.g. a line from new york to
// san francisco and zooming to new your will lead to a negative 5 digit
// negative coord).
function isRelativeCoord(v) {
    return typeof v === "string" && v.includes("%");
}

// Helper function to determine the number of entries in an object
Object.size = function (obj) {
    let size = 0,
        key;
    for (key in obj) {
        if (obj.hasOwnProperty(key)) size++; // eslint-disable-line no-prototype-builtins
    }
    return size;
};

// Add compatibility code for browsers not supporting Function.prototype.bind().
// see https://developer.mozilla.org/de/docs/Web/JavaScript/Reference/Global_Objects/Function/bind
if (!Function.prototype.bind) {
    Function.prototype.bind = function (oThis) {
        if (typeof this !== "function") {
            // closest thing possible to the ECMAScript 5
            // internal IsCallable function
            throw new TypeError("Function.prototype.bind - what is trying to be bound is not callable");
        }

        const aArgs = Array.prototype.slice.call(arguments, 1),
            fToBind = this,
            fNOP = function () {},
            fBound = function () {
                return fToBind.apply(
                    this instanceof fNOP ? this : oThis,
                    aArgs.concat(Array.prototype.slice.call(arguments))
                );
            };

        fNOP.prototype = this.prototype;
        fBound.prototype = new fNOP();

        return fBound;
    };
}

// Is missing in some browser, e.g. IE
// Taken from Mozilla's (ECMA-262)
// (https://developer.mozilla.org/en/JavaScript/Reference/Global_Objects/Array/indexOf)
if (!Array.prototype.indexOf) {
    Array.prototype.indexOf = function (searchElement /*, fromIndex */) {
        "use strict";
        if (this === void 0 || this === null) throw new TypeError();

        const t = Object(this);
        const len = t.length >>> 0;
        if (len === 0) return -1;

        let n = 0;
        if (arguments.length > 0) {
            n = Number(arguments[1]);
            if (n !== n) n = 0;
            else if (n !== 0 && n !== 1 / 0 && n !== -(1 / 0)) n = (n > 0 || -1) * Math.floor(Math.abs(n));
        }

        if (n >= len) return -1;

        let k = n >= 0 ? n : Math.max(len - Math.abs(n), 0);

        for (; k < len; k++) {
            if (k in t && t[k] === searchElement) return k;
        }
        return -1;
    };
}

function getEffectiveStyle(e, attr) {
    if (e.style[attr]) {
        // Object local
        return e.style[attr];
    } else if (document.defaultView && document.defaultView.getComputedStyle) {
        // DOM
        return document.defaultView.getComputedStyle(e, null).getPropertyValue(attr);
    } else if (e.currentStyle) {
        // IE
        const ie_attr = attr.replace(/-(\w)/g, function (strMatch, p1) {
            return p1.toUpperCase();
        });
        const f = e.currentStyle[ie_attr];
        if (f.length > 0) {
            return f;
        }
    }
    return null;
}

let g_zoom_factor = null;
function getZoomFactor() {
    if (g_zoom_factor !== null) return g_zoom_factor; // only compute once

    const zoom = getViewParam("zoom");
    // Fill: At first use 100% zoom. Later, when everything has been rendered,
    // calculate the fill zoom factor and re-render with this option.
    if (zoom === null || zoom == "fill") g_zoom_factor = 100;
    else g_zoom_factor = parseInt(zoom);

    return g_zoom_factor;
}

function isZoomed() {
    return getZoomFactor() !== 100;
}

/**
 * Handles the zoom factor of the current view for a single integer which
 * might be a coordinate or a dimension of an object
 */
function addZoomFactor(coord, forced) {
    if (typeof forced === "undefined") forced = false;

    if (!forced && oGeneralProperties.zoom_scale_objects && oGeneralProperties.zoom_scale_objects != 1)
        return parseInt(coord);

    return parseInt((coord * getZoomFactor()) / 100);
}

function rmZoomFactor(coord, forced) {
    if (typeof forced === "undefined") forced = false;

    if (!forced && oGeneralProperties.zoom_scale_objects && oGeneralProperties.zoom_scale_objects != 1)
        return parseInt(coord);

    return parseInt((coord / getZoomFactor()) * 100);
}

function zoomHandler(event, obj, forced_zoom) {
    // Another IE specific thing: "this" points to the window element,
    // not the raising object
    if (obj == window) {
        if (event.srcElement) {
            obj = event.srcElement;
        }
    }

    if (!obj) return false;

    // This can not be added directly to the object beacause the
    // width/height is scaled in at least firefox automatically
    //
    // IE FAIL: Needs to be made visible during getting obj.width/height
    // because IE can not tell us anything about the dimensions when
    // the object is not visible
    obj.style.display = "block";
    const width = addZoomFactor(obj.width, forced_zoom);
    const height = addZoomFactor(obj.height, forced_zoom);

    obj.style.display = "none";

    obj.width = width;
    obj.height = height;
    // Now really show the image
    obj.style.display = "block";

    // Fix also the label position on e.g. automap nodes
    const arr = obj.id.split("-");
    let map_obj = getMapObjByDomObjId(arr[0]);
    if (map_obj && typeof map_obj.updateLabel == "function") {
        map_obj.updateLabel();
    }

    map_obj = null;
    obj = null;
}

/**
 * Hides the object from being displayed and adds a load handler
 * which resizes the object based on the zoom factor. The hiding
 * at the beginning is done to prevent up-then-over effects during
 * resizing of the objects.
 * The '.src' attribute must be assigned afterwards
 */
function addZoomHandler(oImage, forced_zoom) {
    if (!isZoomed()) return; // If not zoomed, no handler is needed

    if (typeof forced_zoom == "undefined") forced_zoom = false;

    oImage.style.display = "none";

    addEvent(oImage, "load", function (event) {
        zoomHandler(event, this, forced_zoom);
    });
    oImage = null;
}

/**
 * Handle localized strings. The rendered HTML pages create a object
 * named oLocales which holds the localization strings forwarded to
 * the javascript frontend. This takes the native strings and cares
 * about replacing vars.
 *
 * replace must be an array of pairs (2 item array) where the first
 * item ist the key (without the "[" and "]") and the second ist the
 * value to insert into the localized string.
 */
function _(s, replace) {
    if (typeof s === "undefined") return "";

    // Load localized version from PHP code (if available)
    if (isset(oLocales[s])) {
        s = oLocales[s];
    } else {
        eventlog("localize", "warning", "String is not localizable '" + s + "'");
    }

    // Replace HTML codes
    s = s.replace(/<(\/|)(i|b)>/gi, "");
    s = s.replace("&auml;", "ä").replace("&uuml;", "ü");
    s = s.replace("&ouml;", "ö").replace("&szlig;", "");

    // optional replace of macros
    if (typeof replace != "undefined") {
        for (let i = 0; i < replace.length; i++) {
            s = s.replace("[" + replace[i][0] + "]", replace[i][1]);
        }
    }

    return s;
}

function has_class(o, cn) {
    if (!o.classList) return false;
    return o.classList.contains(cn);
}

function remove_class(o, cn) {
    const parts = o.className.split(" ");
    const new_parts = Array();
    for (let x = 0; x < parts.length; x++) {
        if (parts[x] != cn) new_parts.push(parts[x]);
    }
    o.className = new_parts.join(" ");
}

function add_class(o, cn) {
    if (!has_class(o, cn)) o.className += " " + cn;
}

function change_class(o, a, b) {
    remove_class(o, a);
    add_class(o, b);
}

// Calculates a position between two integers
function middle(x1, x2, cut) {
    return parseInt(x1) + parseInt((x2 - x1) * cut);
}

// Returns the maximum value in an array
function max(arr) {
    let max = arr[0];

    for (let i = 1, len = arr.length; i < len; i++) {
        if (arr[i] > max) {
            max = arr[i];
        }
    }

    return max;
}

// Returns the minimum value in an array
function min(arr) {
    let min = arr[0];

    for (let i = 1, len = arr.length; i < len; i++) {
        if (arr[i] < min) {
            min = arr[i];
        }
    }

    return min;
}

function newX(a, b, x, y) {
    return Math.round(Math.cos(Math.atan2(y, x) + Math.atan2(b, a)) * Math.sqrt(x * x + y * y));
}

function newY(a, b, x, y) {
    return Math.round(Math.sin(Math.atan2(y, x) + Math.atan2(b, a)) * Math.sqrt(x * x + y * y));
}

// simple implementation of function default arguments when
// using objects as function parameters. Example:
// function xxx(args) {
//     args = merge_args({
//         'arg2': 'default_val',
//     });
// }
// xxx({
//   'arg1': 'val1',
//   'arg3': 'val3',
// })
function merge_args() {
    const defaults = arguments[0];
    const args = arguments[1] || {};

    for (const name in args) defaults[name] = args[name];

    return defaults;
}

function executeJS(obj) {
    const aScripts = obj.getElementsByTagName("script");
    for (let i = 0; i < aScripts.length; i++) {
        if (aScripts[i].src && aScripts[i].src !== "") {
            const oScr = document.createElement("script");
            oScr.src = aScripts[i].src;
            document.getElementsByTagName("HEAD")[0].appendChild(oScr);
        } else {
            try {
                eval(aScripts[i].text);
            } catch (e) {
                alert(aScripts[i].text + "\nError:" + e.message);
            }
        }
    }
}
