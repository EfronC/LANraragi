import * as Server from "./mod/server.js";
import * as LRR from "./mod/common.js";
import { loadContentData, state } from "./mod/reader_common.js";
import { addCategoryBadge } from "./mod/reader_archive_overlay.js";

export async function initializeAll() {
    $(document).on("click.edit-metadata", "#edit-archive", () => LRR.openInNewTab(new LRR.ApiURL(`/edit?id=${state.id}`)));
    $(document).on("click.delete-archive", "#delete-archive", () => {
        const isTank = state.id.startsWith("TANK_");
        LRR.closeOverlay();
        LRR.showPopUp({
            text: isTank ? I18N.ConfirmTankoubonDeletion : I18N.ConfirmArchiveDeletion,
            icon: "warning",
            showCancelButton: true,
            focusConfirm: false,
            confirmButtonText: I18N.ConfirmYes,
            reverseButtons: true,
            confirmButtonColor: "#d33",
        }).then((result) => {
            if (result.isConfirmed) {
                if (isTank) Server.deleteTankoubon(state.id, () => { document.location.href = "./"; });
                else Server.deleteArchive(state.id, () => { document.location.href = "./"; });
            }
        });
    });
    $(document).on("click.add-category", "#add-category", (e) => {
        e.preventDefault();
        if ($("#category").val() === "" || $(`#archive-categories a[data-id="${$("#category").val()}"]`).length !== 0) { return; }
        Server.addArchiveToCategory(state.id, $("#category").val());
        const categoryId = $("#category").val();
        addCategoryBadge(categoryId);

        if (categoryId === localStorage.bookmarkCategoryId) {
            // Turn ON bookmark icon.
            state.isBookmarked.value = true;
        }
    });
    $(document).on("click.remove-category", ".remove-category", (e) => {
        e.preventDefault();
        const catId = $(e.target).attr("data-id");
        Server.removeArchiveFromCategory(state.id, $(e.target).attr("data-id"));
        $(e.target).closest(".gt").remove();

        if (catId === localStorage.bookmarkCategoryId) {
            // Turn OFF the bookmark icon
            state.isBookmarked.value = false;
        }
    });
    
    const params = new URLSearchParams(window.location.search);
    state.id = params.get("id");
    $(document).on("click.continue", "#continue", () => { window.location.href = new LRR.ApiURL(`/reader?id=${state.id}`); });
    await test();
};

export async function test() {
    loadContentData().then(() => {
        // Regex look in tags for artist
        const artist = state.content.value.tags.match(/artist:([^,]+)(?:,|$)/i);
        if (artist) {
            const artistName = artist[1];
            const artistSearchUrl = `/?sort=0&q=artist%3A${encodeURIComponent(artistName)}%24&`;
            const link = $("<a></a>")
                .attr("href", artistSearchUrl)
                .text(artistName);
            const titleContainer = $("<span></span>")
                .text(`${state.content.value.title} by `)
                .append(link);
            $("#archive-title-overlay").empty().append(titleContainer.clone());
        } else {
            $("#archive-title-overlay").text(state.content.value.title);
        }

        $("#tagContainer").append(LRR.buildTagsDiv(state.content.value.tags));

        $("#tagContainer").append(`<div class="archive-summary"/>`);
        $(".archive-summary").text(state.content.value.summary);

        // Regex look in tags for artist
        fillTable(state.content.value.chapters);
        
    });
}

function fillTable(data) {
    const tbody = document.querySelector("#chapters tbody");
    tbody.innerHTML = "";

    data.forEach((item, index) => {
        const tr = document.createElement("tr");
        tr.className = index % 2 === 0 ? "gtr1" : "gtr";

        tr.innerHTML = `
            <td class="gl3m glname">
                <a href="/reader?id=${state.id}&p=${item.startPage}" id="page_${item.startPage}">
                    <div class="glink"></div>
                </a>
            </td>
        `;

        tr.querySelector(".glink").textContent = item.name;

        tbody.appendChild(tr);
    });
}
