export function canPreview(extension) {
    const supported_extensions = [
        "odt",
        "odp",
        "ods",
        "fodt",
        "pdf",
        "ott",
        "fodp",
        "otp",
        "fods",
        "ots",
    ];
    return supported_extensions.includes(extension);
}

// PDFs open in Odoo's own pdf.js viewer, which only loads files from this origin.
// ViewerJS bundled pdf.js 1.1.114, which runs script from a crafted PDF
// (CVE-2018-5158, CVE-2024-4367); that copy is gone.
function getPdfViewerUrl(file_url) {
    return (
        (window.location.origin || "") +
        "/web/static/lib/pdfjs/web/viewer.html?file=" +
        encodeURIComponent(file_url) +
        "#pagemode=none"
    );
}

export function getUrl(
    attachment_id,
    attachment_url,
    attachment_extension,
    attachment_title
) {
    var url = "";
    if (
        attachment_extension === "pdf" &&
        !(attachment_url && attachment_url.slice(0, 21) === "/web/static/lib/pdfjs")
    ) {
        return getPdfViewerUrl(
            attachment_url
                ? attachment_url.replace(window.location.origin, "")
                : "/web/content/" + attachment_id
        );
    }
    if (attachment_url) {
        if (attachment_url.slice(0, 21) === "/web/static/lib/pdfjs") {
            url = (window.location.origin || "") + attachment_url;
        } else {
            url =
                (window.location.origin || "") +
                "/attachment_preview/static/lib/ViewerJS/index.html" +
                "?type=" +
                encodeURIComponent(attachment_extension) +
                "&title=" +
                encodeURIComponent(attachment_title) +
                "&zoom=automatic" +
                "#" +
                attachment_url.replace(window.location.origin, "");
        }
        return url;
    }
    url =
        (window.location.origin || "") +
        "/attachment_preview/static/lib/ViewerJS/index.html" +
        "?type=" +
        encodeURIComponent(attachment_extension) +
        "&title=" +
        encodeURIComponent(attachment_title) +
        "&zoom=automatic" +
        "#" +
        "/web/content/" +
        attachment_id +
        "?model%3Dir.attachment";

    return url;
}

// `env` is a parameter now: Owl 3 removed the static Component.env this used
// to read, and every caller is a component method with `this.env` to hand.
export function showPreview(
    env,
    attachment_id,
    attachment_url,
    attachment_extension,
    attachment_title,
    split_screen,
    attachment_info_list
) {
    if (split_screen && attachment_info_list) {
        // The side panel loads each entry's previewUrl, which 20.0's mail
        // attachments do not carry; build it for the ones it can show.
        const previews = attachment_info_list
            .filter((attachment) => canPreview(attachment.extension))
            .map((attachment) => ({
                id: attachment.id,
                previewUrl: getUrl(
                    attachment.id,
                    attachment.defaultSource,
                    attachment.extension,
                    attachment.name
                ),
            }));
        env.bus.trigger("open_attachment_preview", {
            attachment_id,
            attachment_info_list: previews,
        });
    } else {
        window.open(
            getUrl(
                attachment_id,
                attachment_url,
                attachment_extension,
                attachment_title
            )
        );
    }
}
