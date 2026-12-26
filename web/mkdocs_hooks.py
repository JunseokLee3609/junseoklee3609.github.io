"""Feed the existing Quarto notes and interactive lessons to MkDocs Material."""

import json
import subprocess
from html import escape
from pathlib import Path

from mkdocs.plugins import event_priority
from mkdocs.structure.files import File
from mkdocs.structure.toc import AnchorLink, TableOfContents

ROOT = Path(__file__).resolve().parent.parent
documents = {}


def on_files(files, *, config):
    # MkDocs has cleaned site_dir. Node emits assets there and returns the
    # rendered bodies in memory, without a second tree of Markdown/HTML files.
    result = subprocess.run(
        ["node", "web/build.mjs", "--material", config.site_dir],
        cwd=ROOT, stdout=subprocess.PIPE, check=True,
    )
    site = json.loads(result.stdout)
    config.site_name = site["name"]
    config.nav = site["nav"]
    documents.clear()
    for doc in site["pages"]:
        path = doc["source"]
        documents[path] = doc
        files.append(File.generated(config, path, content=""))
    return files


def on_page_content(html, *, page, config, files):
    doc = documents[page.file.src_uri]
    page.meta["description"] = doc["description"]
    # Preserve the renderer's section-N IDs in both the sidebar and mobile TOC.
    title = AnchorLink(escape(doc["title"]), "page-title", 1)
    parents = [title]
    for heading in doc["headers"]:
        level = heading["depth"]
        while len(parents) > 1 and parents[-1].level >= level:
            parents.pop()
        item = AnchorLink(escape(heading["text"]), heading["id"], level)
        parents[-1].children.append(item)
        parents.append(item)
    page.toc = TableOfContents([title])
    return doc["html"]


@event_priority(-50)
def on_page_context(context, *, page, config, nav):
    # Material has indexed this page. Keep its topic and simulator deep links
    # adjacent to their parent, including lessons without a Markdown heading.
    links = documents[page.file.src_uri]["search"]
    if links:
        plugin = config.plugins.get("material/search") or config.plugins["search"]
        plugin.search_index.entries.extend(links)
    return context
