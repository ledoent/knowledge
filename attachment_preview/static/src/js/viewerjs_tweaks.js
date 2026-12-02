/* Copyright 2014 Therp BV (<http://therp.nl>)
 * License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl). */

// This file contains tweaks for viewerjs itself and is not meant to be run in
// OpenERP's context

// ViewerJS opens whatever URL follows the `#`, so a link could point it at a file
// on any server. Drop a document that is not from this origin before its onload
// handler reads the hash.
(function () {
    "use strict";
    var document_url = window.location.hash.substring(1);
    if (!document_url) {
        return;
    }
    var origin = null;
    try {
        origin = new URL(document_url, window.location.href).origin;
    } catch {
        origin = null;
    }
    if (origin !== window.location.origin) {
        window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search
        );
    }
})();

(function (original_Viewer) {
    "use strict";
    window.Viewer = function (plugin, parameters) {
        if (!plugin) {
            // eslint-disable-next-line no-alert
            alert("Unsupported file type");
        }
        return original_Viewer(plugin, parameters);
    };
})(window.Viewer);
