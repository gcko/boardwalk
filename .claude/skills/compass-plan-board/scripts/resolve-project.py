#!/usr/bin/env python3
"""Resolve one Boardwalk GitHub Project into the facts Compass's plan-board setup asks for.

Usage:
  resolve-project.py                 list the Boardwalk Projects
  resolve-project.py <ref>           resolve one: a number, a Project URL, or a title
                                     ("Boardwalk: Hangman" or just "Hangman")

Read-only: it calls `gh` and prints. It writes nothing, and it never prints a token.
"""
import json
import re
import subprocess
import sys

OWNER = "gcko"
REPO = "gcko/boardwalk"
PREFIX = "Boardwalk: "
# Compass's board groups, mapped from this repository's Status options. Any option not listed
# here is left for the person to map during the Compass setup.
WORDS = {"Todo": "not_started", "In Progress": "running", "Done": "done"}


def gh(*args):
    result = subprocess.run(["gh", *args], capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"gh {args[0]} {args[1] if len(args) > 1 else ''} failed: {result.stderr.strip()}")
    return result.stdout


def projects():
    data = json.loads(gh("project", "list", "--owner", OWNER, "--format", "json", "--limit", "100"))
    return [p for p in data["projects"] if p["title"].startswith(PREFIX)]


def resolve(ref, listed):
    match = re.search(rf"github\.com/users/{OWNER}/projects/(\d+)", ref)
    if match or ref.isdigit():
        number = int(match.group(1) if match else ref)
        found = [p for p in listed if p["number"] == number]
    else:
        wanted = {ref.casefold(), (PREFIX + ref).casefold()}
        found = [p for p in listed if p["title"].casefold() in wanted]
    if len(found) != 1:
        names = "\n".join(f"  {p['number']}  {p['title']}" for p in listed)
        sys.exit(f"No single Boardwalk Project matches {ref!r}. Choose one of:\n{names}")
    return found[0]


def project_scope():
    # gh prints the scope list on one line; read only that line so no token text is handled.
    status = subprocess.run(["gh", "auth", "status", "--hostname", "github.com"],
                            capture_output=True, text=True)
    line = next((l for l in (status.stdout + status.stderr).splitlines() if "Token scopes" in l), "")
    return "'project'" in line or "'read:project'" in line


def main():
    listed = projects()
    if len(sys.argv) < 2:
        for p in sorted(listed, key=lambda p: p["number"]):
            print(f"{p['number']}\t{p['title']}\t{p['url']}")
        return
    project = resolve(sys.argv[1], listed)
    number = str(project["number"])

    fields = json.loads(gh("project", "field-list", number, "--owner", OWNER, "--format", "json"))["fields"]
    status = next((f for f in fields if f["name"] == "Status"), None)
    if status is None:
        sys.exit(f"Project {number} has no Status field; Compass needs one for a project source.")
    options = [o["name"] for o in status.get("options", [])]
    words = {name: WORDS[name] for name in options if name in WORDS}
    unmapped = [name for name in options if name not in WORDS]

    items = json.loads(gh("project", "item-list", number, "--owner", OWNER, "--limit", "500",
                          "--format", "json"))["items"]
    issues = [i for i in items if i["content"].get("type") == "Issue"]
    others = [i for i in issues if i["content"].get("repository") != REPO]
    by_status = {}
    for item in issues:
        by_status[item.get("status") or "(none)"] = by_status.get(item.get("status") or "(none)", 0) + 1
    milestones = sorted({(i.get("milestone") or {}).get("title", "(no milestone)") for i in issues})

    facts = {
        "project": project["title"],
        "url": project["url"],
        "public": project.get("public"),
        "owner": OWNER,
        "number": project["number"],
        "status_field": status["id"],
        "status_options": options,
        "unmapped_status_options": unmapped,
        "lanes": len(issues),
        "lanes_by_status": by_status,
        "issues_from_other_repositories": len(others),
        "milestones": milestones,
        "gh_login_has_project_scope": project_scope(),
        "draft_tracker_entry": {
            "provider": "github",
            "kind": "project",
            "owner": OWNER,
            "number": project["number"],
            "status_field": status["id"],
            "words": words,
        },
    }
    print(json.dumps(facts, indent=2))


if __name__ == "__main__":
    main()
