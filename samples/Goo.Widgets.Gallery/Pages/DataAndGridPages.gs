package Goo.Widgets.Gallery

import Goo
import Goo.Widgets
import System
import System.Collections.Generic
import System.Globalization

internal class GalleryTreeEntry {
    internal var Id string
    internal var Label string
    internal var HasChildren bool
    internal var CheckState AccessibilityChecked
    internal var Children List[GalleryTreeEntry] = List[GalleryTreeEntry]()

    internal init(id string, label string, checkState AccessibilityChecked, hasChildren bool = false) {
        Id = id
        Label = label
        CheckState = checkState
        HasChildren = hasChildren
    }
}

internal class ListsTreesVirtualPageCell : Cell[GalleryContext], IDisposable {
    private var listQuery string = ""
    private var listMultiSelect bool = false
    private var listSelectedId string? = "msg-release"
    private var listSelectedIds IReadOnlyList[string] = []string{"msg-release", "msg-shader"}

    private let treeRoots List[GalleryTreeEntry] = List[GalleryTreeEntry]()
    private var treeExpandedIds IReadOnlyList[string] = []string{"workspace", "src"}
    private var treeSelectedId string? = "shell-gs"
    private var archiveLoaded bool = false
    private var archiveLoading bool = false
    private var lazyTimer WindowTimer?
    private var disposed bool = false

    private let tileItems[]int32
    private let logLines List[string] = List[string]()
    private let logState VirtualRowsState[string] = VirtualRowsState[string]()
    private var logVersion int64 = 1
    private var followEnd bool = true

    public init() {
        let workspace = GalleryTreeEntry("workspace", "goo-widgets", AccessibilityChecked.Mixed, true)
        let src = GalleryTreeEntry("src", "src", AccessibilityChecked.Mixed, true)
        src.Children.Add(GalleryTreeEntry("shell-gs", "GalleryShell.gs", AccessibilityChecked.True))
        src.Children.Add(GalleryTreeEntry("grid-gs", "DataGrid.gs", AccessibilityChecked.True))
        src.Children.Add(GalleryTreeEntry("tree-gs", "TreeView.gs", AccessibilityChecked.False))

        let docs = GalleryTreeEntry("docs", "docs", AccessibilityChecked.False, true)
        docs.Children.Add(GalleryTreeEntry("readme-md", "Widgets.md", AccessibilityChecked.False))
        docs.Children.Add(GalleryTreeEntry("theme-md", "Theming.md", AccessibilityChecked.False))

        let archive = GalleryTreeEntry("archive", "Archive (lazy)", AccessibilityChecked.False, true)

        workspace.Children.Add(src)
        workspace.Children.Add(docs)
        workspace.Children.Add(archive)
        treeRoots.Add(workspace)
        syncCheckStates()

        tileItems = [1000]int32
        for i in 0 ... 1000 {
            tileItems[i] = i
        }

        let levels = []string{"INFO", "DEBUG", "WARN", "TRACE"}
        let modules = []string{"layout", "vulkan", "text", "grid", "input"}
        for i in 0 ... 2000 {
            let lineNo = i + 1
            let lineTag = lineNo.ToString("D4", CultureInfo.InvariantCulture)
            let lvl = levels[i % levels.Length]
            let mod = modules[i % modules.Length]
            if i % 5 == 0 {
                logLines.Add(
                    "[${lineTag}] ${lvl} ${mod}: Frame ${i} measured 42 nodes, rebuilt dirty region (0, 0, 1280, 720) and uploaded atlas slice in 1.${i % 9} ms."
                )
            } else {
                logLines.Add("[${lineTag}] ${lvl} ${mod}: Committed batch #${lineNo} (${12 + (i % 48)} ops).")
            }
        }
    }

    public func Dispose() {
        disposed = true
        cancelLazyTimer()
    }

    protected override func Unmounting() {
        cancelLazyTimer()
    }

    private func cancelLazyTimer() {
        if let timer = lazyTimer {
            timer.Dispose()
            lazyTimer = nil
        }
    }

    private func findEntry(list List[GalleryTreeEntry], id string) GalleryTreeEntry? {
        for item in list {
            if item.Id == id {
                return item
            }
            let nested = findEntry(item.Children, id)
            if nested != nil {
                return nested
            }
        }
        return nil
    }

    private func setSubtreeCheck(entry GalleryTreeEntry, next AccessibilityChecked) {
        entry.CheckState = next
        for child in entry.Children {
            setSubtreeCheck(child, next)
        }
    }

    private func recomputeCheckState(entry GalleryTreeEntry) AccessibilityChecked {
        if entry.Children.Count == 0 {
            return entry.CheckState
        }
        var allTrue = true
        var allFalse = true
        for child in entry.Children {
            let state = recomputeCheckState(child)
            if state != AccessibilityChecked.True {
                allTrue = false
            }
            if state != AccessibilityChecked.False {
                allFalse = false
            }
        }
        entry.CheckState = allTrue
        ? AccessibilityChecked.True
        : (allFalse ? AccessibilityChecked.False : AccessibilityChecked.Mixed)
        return entry.CheckState
    }

    private func syncCheckStates() {
        for root in treeRoots {
            let _ = recomputeCheckState(root)
        }
    }

    private func handleTreeCheck(change TreeCheckChange) {
        if let entry = findEntry(treeRoots, change.Id) {
            let next = change.CheckState == AccessibilityChecked.True
            ? AccessibilityChecked.True
            : AccessibilityChecked.False
            setSubtreeCheck(entry, next)
            syncCheckStates()
            Rebuild()
        }
    }

    private func populateArchive() {
        if disposed || archiveLoaded {
            return
        }
        archiveLoading = false
        archiveLoaded = true
        cancelLazyTimer()
        if let archive = findEntry(treeRoots, "archive") {
            let inherited = archive.CheckState == AccessibilityChecked.True
            ? AccessibilityChecked.True
            : AccessibilityChecked.False
            archive.Children.Add(GalleryTreeEntry("arch-2024", "2024-snapshots.tar", inherited))
            archive.Children.Add(GalleryTreeEntry("arch-2025", "2025-releases.tar", inherited))
            archive.Children.Add(GalleryTreeEntry("arch-logs", "bench-logs.jsonl", inherited))
            syncCheckStates()
        }
        Props.PushToast("Lazy children loaded", "Populated 3 entries under Archive.", Tone.Success)
        Rebuild()
    }

    private func handleLoadChildren(id string) {
        if id != "archive" || archiveLoaded || archiveLoading {
            return
        }
        archiveLoading = true
        Rebuild()
        cancelLazyTimer()
        lazyTimer = After(TimeSpan.FromMilliseconds(250.0), () -> populateArchive())
        if lazyTimer == nil {
            populateArchive()
        }
    }

    private func containsId(entry GalleryTreeEntry, id string) bool {
        if entry.Id == id {
            return true
        }
        for child in entry.Children {
            if containsId(child, id) {
                return true
            }
        }
        return false
    }

    private func detachEntry(list List[GalleryTreeEntry], id string) GalleryTreeEntry? {
        for i in 0 ... list.Count {
            if list[i].Id == id {
                let removed = list[i]
                list.RemoveAt(i)
                return removed
            }
            let nested = detachEntry(list[i].Children, id)
            if nested != nil {
                return nested
            }
        }
        return nil
    }

    private func insertRelative(
        list List[GalleryTreeEntry],
        targetId string,
        position TreeDropPosition,
        moved List[GalleryTreeEntry]
    ) bool {
        for i in 0 ... list.Count {
            let item = list[i]
            if item.Id == targetId {
                if position == TreeDropPosition.Into {
                    item.HasChildren = true
                    for entry in moved {
                        item.Children.Add(entry)
                    }
                } else {
                    let insertAt = position == TreeDropPosition.Before ? i : i + 1
                    for k in 0 ... moved.Count {
                        list.Insert(insertAt + k, moved[k])
                    }
                }
                return true
            }
            if insertRelative(item.Children, targetId, position, moved) {
                return true
            }
        }
        return false
    }

    private func ensureExpanded(id string) {
        let next = List[string]()
        var found = false
        for i in 0 ... treeExpandedIds.Count {
            let existing = treeExpandedIds[i]
            if existing == id {
                found = true
            }
            next.Add(existing)
        }
        if !found {
            next.Add(id)
            treeExpandedIds = next.ToArray()
        }
    }

    private func handleTreeDrop(request TreeDropRequest) {
        guard let sources = request.SourceIds else {
            return
        }
        if sources.Count == 0 || String.IsNullOrEmpty(request.TargetId) {
            return
        }
        let validIds = List[string]()
        for i in 0 ... sources.Count {
            let sourceId = sources[i]
            if sourceId == request.TargetId {
                continue
            }
            if let sourceEntry = findEntry(treeRoots, sourceId) {
                if !containsId(sourceEntry, request.TargetId) {
                    validIds.Add(sourceId)
                }
            }
        }
        if validIds.Count == 0 {
            return
        }

        let moved = List[GalleryTreeEntry]()
        for id in validIds {
            if let detached = detachEntry(treeRoots, id) {
                moved.Add(detached)
            }
        }
        if moved.Count == 0 {
            return
        }
        let inserted = insertRelative(treeRoots, request.TargetId, request.Position, moved)
        if !inserted {
            for entry in moved {
                treeRoots.Add(entry)
            }
        } else if request.Position == TreeDropPosition.Into {
            ensureExpanded(request.TargetId)
        }
        syncCheckStates()
        Props.PushToast(
            "Tree updated",
            "Moved ${moved.Count} item(s) ${request.Position} ${request.TargetId}.",
            Tone.Info
        )
        Rebuild()
    }

    private func toTreeNode(entry GalleryTreeEntry) TreeNode {
        var childNodes IReadOnlyList[TreeNode]? = nil
        if entry.Children.Count > 0 {
            let built = [entry.Children.Count]TreeNode
            for i in 0 ... entry.Children.Count {
                built[i] = toTreeNode(entry.Children[i])
            }
            childNodes = built
        }
        return TreeNode{
            Id: entry.Id,
            Label: entry.Label,
            Children: childNodes,
            HasChildren: entry.HasChildren || entry.Children.Count > 0,
            CheckState: entry.CheckState,
        }
    }

    private func buildTreeNodes() IReadOnlyList[TreeNode] {
        let built = [treeRoots.Count]TreeNode
        for i in 0 ... treeRoots.Count {
            built[i] = toTreeNode(treeRoots[i])
        }
        return built
    }

    private func appendLogLine() {
        let nextNo = logLines.Count + 1
        let lineTag = nextNo.ToString("D4", CultureInfo.InvariantCulture)
        logLines.Add("[${lineTag}] INFO live: Appended live stream event #${nextNo} (followEnd=${followEnd}).")
        logVersion++
        Rebuild()
    }

    protected override func Build() Blob {
        let density = Props.Density

        let inboxSections = []ListViewSection{
            ListViewSection(
                "pinned",
                "Pinned",
                []ListViewItem{
                    ListViewItem{
                        Id: "msg-release",
                        Label: "Release 0.33.0 checklist",
                        Caption: "Build sign-off ready for Linux, Windows, and Android",
                        Unread: true,
                        Count: 4,
                    },
                    ListViewItem{
                        Id: "msg-shader",
                        Label: "Vulkan glyph atlas cache",
                        Caption: "Subpixel alignment verified across HiDPI monitors",
                        Unread: false,
                        Count: 2,
                    },
                }
            ),
            ListViewSection(
                "all",
                "All Messages",
                []ListViewItem{
                    ListViewItem{
                        Id: "msg-grid",
                        Label: "DataGrid 100k benchmark",
                        Caption: "Lazy RowAt scroll stays under 0.6ms per frame",
                        Unread: true,
                        Count: 9,
                    },
                    ListViewItem{
                        Id: "msg-a11y",
                        Label: "Accessibility tree audit",
                        Caption: "AT-SPI roles validated for menus and tree items",
                        Unread: false,
                    },
                    ListViewItem{
                        Id: "msg-rtl",
                        Label: "RTL layout review",
                        Caption: "Drawer, Breadcrumb, and TabBar mirror cleanly",
                        Unread: true,
                        Count: 1,
                    },
                    ListViewItem{
                        Id: "msg-theme",
                        Label: "High contrast tokens",
                        Caption: "Focus rings meet WCAG contrast targets",
                        Unread: false,
                    },
                    ListViewItem{
                        Id: "msg-ci",
                        Label: "Nightly test runner",
                        Caption: "All 5 wave suites passed on net10.0",
                        Unread: false,
                        Count: 12,
                    },
                }
            ),
        }

        let selectionLabel = listMultiSelect
        ? "${listSelectedIds.Count} selected"
        : (listSelectedId ?? "None")

        let listViewSection = Column{
            Gap: 10.0,
            Width: Length.Percent(100.0),
            Row{
                Gap: 10.0,
                AlignItems: AlignItems.Center,
                FlexWrap: FlexWrap.Wrap,
                Width: Length.Percent(100.0),
                TextField{
                    Placeholder: "Filter inbox messages...",
                    Value: listQuery,
                    Clearable: true,
                    Density: density,
                    AccessibilityName: "Filter inbox messages",
                    OnChange: (next string) -> {
                        listQuery = next
                        Rebuild()
                    },
                    Style: Style{FlexGrow: 1.0, MinWidth: 180.0},
                },
                ToggleButton{
                    Value: listMultiSelect,
                    Content: listMultiSelect ? "Selection: Multiple" : "Selection: Single",
                    Variant: ButtonVariant.Outline,
                    Density: density,
                    OnChange: (next bool) -> {
                        listMultiSelect = next
                        Rebuild()
                    },
                },
                Badge(selectionLabel, Tone.Info),
            },
            ListView{
                Sections: inboxSections,
                Query: listQuery,
                SelectionMode: listMultiSelect ? SelectionMode.Multiple : SelectionMode.Single,
                SelectedId: listMultiSelect ? nil : listSelectedId,
                SelectedIds: listMultiSelect ? listSelectedIds : nil,
                Density: density,
                AccessibilityName: "Inbox list",
                OnSelect: (id string) -> {
                    listSelectedId = id
                    Rebuild()
                },
                OnSelectionChange: (ids IReadOnlyList[string]) -> {
                    listSelectedIds = ids
                    if ids.Count > 0 {
                        listSelectedId = ids[ids.Count - 1]
                    }
                    Rebuild()
                },
                OnInvoke: (id string) -> Props.PushToast("Message opened", "Opened ${id}.", Tone.Info),
                Style: Style{Width: Length.Percent(100.0), Height: 240.0},
            },
        }

        let treeSection = Column{
            Gap: 8.0,
            Width: Length.Percent(100.0),
            Row{
                Gap: 8.0,
                FlexWrap: FlexWrap.Wrap,
                AlignItems: AlignItems.Center,
                Badge(archiveLoaded ? "Archive loaded" : "Archive lazy", archiveLoaded ? Tone.Success : Tone.Info),
                Text{
                    Content: "Expand Archive to load children lazily, toggle checkboxes, or drag nodes to reorder.",
                    Opacity: 0.75,
                },
            },
            TreeView{
                Nodes: buildTreeNodes(),
                ExpandedIds: treeExpandedIds,
                SelectedId: treeSelectedId,
                LoadingIds: archiveLoading ? []string{"archive"} : nil,
                Density: density,
                AccessibilityName: "Workspace tree",
                OnExpandedIdsChange: (ids IReadOnlyList[string]) -> {
                    treeExpandedIds = ids
                    Rebuild()
                },
                OnSelect: (id string) -> {
                    treeSelectedId = id
                    Rebuild()
                },
                OnCheckChange: (change TreeCheckChange) -> handleTreeCheck(change),
                OnLoadChildren: (id string) -> handleLoadChildren(id),
                OnDrop: (req TreeDropRequest) -> handleTreeDrop(req),
                Style: Style{Width: Length.Percent(100.0), Height: 240.0},
            },
        }

        let virtualItemsSection = Column{
            Gap: 8.0,
            Width: Length.Percent(100.0),
            Text{Content: "1,000 fixed-size tiles in a wrapped 2D virtual grid.", Opacity: 0.75},
            VirtualItems[int32]{
                Items: tileItems,
                ItemWidth: 96.0,
                ItemHeight: 44.0,
                ItemKey: (i int32) -> "tile-${i}",
                ItemBuilder: (i int32) -> Container{
                    Width: 96.0,
                    Height: 44.0,
                    Class: "well",
                    BorderRadius: 6.0,
                    Padding: 6.0,
                    JustifyContent: JustifyContent.Center,
                    AlignItems: AlignItems.Center,
                    Text{Content: "Tile #${i + 1}", FontSize: 12.0, FontWeight: 500},
                },
                Accessibility: Accessibility{Role: AccessibilityRole.List, Name: "Virtual tile grid"},
                Style: Style{
                    Width: Length.Percent(100.0),
                    Height: 180.0,
                    FlexDirection: FlexDirection.Row,
                    FlexWrap: FlexWrap.Wrap,
                    Gap: 6.0,
                },
            },
        }

        let virtualRowsSection = Column{
            Gap: 8.0,
            Width: Length.Percent(100.0),
            Row{
                Gap: 10.0,
                AlignItems: AlignItems.Center,
                FlexWrap: FlexWrap.Wrap,
                ActionButton{
                    Content: "Append log line",
                    Variant: ButtonVariant.Primary,
                    Density: density,
                    OnClick: () -> appendLogLine(),
                },
                ToggleSwitch{
                    Value: followEnd,
                    Label: "FollowEnd",
                    Density: density,
                    OnChange: (next bool) -> {
                        followEnd = next
                        Rebuild()
                    },
                },
                Badge("${logLines.Count} lines", Tone.Neutral),
            },
            VirtualRows[string]{
                Items: logLines,
                EstimatedItemHeight: 28.0,
                FollowEnd: followEnd,
                Version: logVersion,
                State: logState,
                ItemKey: (line string) -> line,
                ItemBuilder: (line string) -> Container{
                    Width: Length.Percent(100.0),
                    Padding: Edges(5.0, 10.0),
                    Class: "panel",
                    Text{Content: line, FontSize: 12.0},
                },
                Accessibility: Accessibility{Role: AccessibilityRole.List, Name: "Streaming log viewer"},
                Style: Style{Width: Length.Percent(100.0), Height: 180.0},
            },
        }

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            Props.Section(
                "ListView",
                "Sectioned inbox with query filter, counts, and selection modes.",
                listViewSection
            ),
            Props.Section("TreeView", "Tri-state checkboxes, lazy branch loading, and drag-and-drop.", treeSection),
            Props.Section("VirtualItems[int32]", "1,000-item wrapped virtual 2D tile grid.", virtualItemsSection),
            Props.Section(
                "VirtualRows[string]",
                "2,000-row variable-height log viewer with FollowEnd.",
                virtualRowsSection
            ),
        }
    }
}

internal data struct ServiceRow {
    internal var Id string
    internal var Name string
    internal var Region string
    internal var Status string
    internal var LatencyMs int32
    internal var Owner string
    internal var Notes string
}

internal class DataGridPageCell : Cell[GalleryContext] {
    private let liveRows List[ServiceRow] = List[ServiceRow]()
    private let lazyOverrides Dictionary[int32, ServiceRow] = Dictionary[int32, ServiceRow]()
    private var lazyMode bool = false
    private var multiSort bool = false
    private var fitColumns bool = false
    private var pinNameColumn bool = false
    private var showRowHover bool = true
    private var editTriggerId string = "selected"
    private var sorts IReadOnlyList[DataGridSortColumn] = []DataGridSortColumn{}
    private var columnWidths IReadOnlyDictionary[string, float64] = Dictionary[string, float64](StringComparer.Ordinal)
    private var selectedIds IReadOnlyList[string] = []string{"svc-01"}
    private var allSelected bool = false
    private var expandedIds IReadOnlyList[string] = []string{"svc-01"}
    private var rowVersion int64 = 1

    public init() {
        let names = []string{
            "Auth Gateway",
            "Billing Ledger",
            "Edge Router",
            "Event Ingest",
            "Search Indexer",
            "Asset CDN",
            "Telemetry Collector",
            "Session Store",
            "Webhook Dispatcher",
            "Feature Flags",
            "Artifact Registry",
            "Build Scheduler",
            "Metrics Aggregator",
            "Audit Logger",
            "License Verifier",
            "Notification Relay",
            "Image Pipeline",
            "Shader Cache",
            "Sync Coordinator",
            "Quota Enforcer",
            "DNS Controller",
            "Certificate Rotator",
            "Trace Sampler",
            "Backup Worker",
        }
        let regions = []string{"us-east", "us-west", "eu-central", "ap-south"}
        let statuses = []string{"Healthy", "Healthy", "Degraded", "Healthy", "Incident"}
        let owners = []string{"Maya Chen", "Liam Ortiz", "Nora Patel", "Jonas Lind", "Amina Yusuf", "Devon Brooks"}
        for i in 0 ... names.Length {
            let num = i + 1
            let idTag = num.ToString("D2", CultureInfo.InvariantCulture)
            let region = regions[i % regions.Length]
            let status = statuses[i % statuses.Length]
            let owner = owners[i % owners.Length]
            let latency = 14 + ((i * 19) % 185)
            liveRows.Add(
                ServiceRow{
                    Id: "svc-${idTag}",
                    Name: names[i],
                    Region: region,
                    Status: status,
                    LatencyMs: latency,
                    Owner: owner,
                    Notes: "${names[i]} running in ${region} (${latency} ms p95) managed by ${owner}.",
                }
            )
        }
    }

    private func statusTone(status string) Tone {
        return switch status {
            case "Healthy": Tone.Success
            case "Degraded": Tone.Warning
            case "Incident": Tone.Danger
            default: Tone.Neutral
        }
    }

    private func compareColumn(a ServiceRow, b ServiceRow, columnId string) int32 {
        return switch columnId {
            case "name": StringComparer.OrdinalIgnoreCase.Compare(a.Name, b.Name)
            case "region": StringComparer.OrdinalIgnoreCase.Compare(a.Region, b.Region)
            case "status": StringComparer.OrdinalIgnoreCase.Compare(a.Status, b.Status)
            case "latency": a.LatencyMs.CompareTo(b.LatencyMs)
            case "owner": StringComparer.OrdinalIgnoreCase.Compare(a.Owner, b.Owner)
            default: StringComparer.Ordinal.Compare(a.Id, b.Id)
        }
    }

    private func compareRows(a ServiceRow, b ServiceRow) int32 {
        for i in 0 ... sorts.Count {
            let sort = sorts[i]
            if sort.Direction == SortDirection.None {
                continue
            }
            let cmp = compareColumn(a, b, sort.ColumnId)
            if cmp != 0 {
                return sort.Direction == SortDirection.Descending ? -cmp : cmp
            }
        }
        return StringComparer.Ordinal.Compare(a.Id, b.Id)
    }

    private func buildSortedLiveRows() IReadOnlyList[ServiceRow] {
        let copy = List[ServiceRow](liveRows)
        if sorts.Count > 0 {
            copy.Sort((a ServiceRow, b ServiceRow) -> compareRows(a, b))
        }
        return copy
    }

    private func lazyRowAt(index int32) ServiceRow {
        if lazyOverrides.TryGetValue(index, out var edited) {
            return edited
        }
        let regions = []string{"us-east", "us-west", "eu-central", "ap-south"}
        let statuses = []string{"Healthy", "Healthy", "Degraded", "Healthy", "Incident"}
        let owners = []string{"Maya Chen", "Liam Ortiz", "Nora Patel", "Jonas Lind", "Amina Yusuf", "Devon Brooks"}
        let num = index + 1
        let region = regions[index % regions.Length]
        let status = statuses[index % statuses.Length]
        let owner = owners[index % owners.Length]
        let latency = 10 + ((index * 17) % 240)
        return ServiceRow{
            Id: "lazy-${index}",
            Name: "Service #${num}",
            Region: region,
            Status: status,
            LatencyMs: latency,
            Owner: owner,
            Notes: "Lazy shard #${num} in ${region} reporting ${latency} ms p95 latency.",
        }
    }

    private func lazyRowIndex(id string) int32 {
        if id.StartsWith("lazy-", StringComparison.Ordinal) {
            if Int32.TryParse(id.Substring(5), out var parsed) {
                if parsed >= 0 && parsed < 100000 {
                    return parsed
                }
            }
        }
        return -1
    }

    private func validateCellEdit(edit DataGridCellEdit) string? {
        if edit.Cell.ColumnId == "name" && String.IsNullOrWhiteSpace(edit.Value) {
            return "Service name cannot be empty."
        }
        if edit.Cell.ColumnId == "owner" && String.IsNullOrWhiteSpace(edit.Value) {
            return "Owner cannot be empty."
        }
        return nil
    }

    private func commitCellEdit(edit DataGridCellEdit) {
        let trimmed = edit.Value.Trim()
        if lazyMode {
            let idx = lazyRowIndex(edit.Cell.RowId)
            if idx < 0 {
                return
            }
            let current = lazyRowAt(idx)
            let updated = edit.Cell.ColumnId == "name"
            ? (current with{Name = trimmed})
            : (current with{Owner = trimmed})
            lazyOverrides[idx] = updated
        } else {
            var found = false
            for i in 0 ... liveRows.Count {
                if liveRows[i].Id == edit.Cell.RowId {
                    let current = liveRows[i]
                    liveRows[i] = edit.Cell.ColumnId == "name"
                    ? (current with{Name = trimmed})
                    : (current with{Owner = trimmed})
                    found = true
                    break
                }
            }
            if !found {
                return
            }
        }
        rowVersion++
        Props.PushToast("Cell updated", "${edit.Cell.ColumnId}: ${edit.OriginalValue} -> ${trimmed}", Tone.Success)
        Rebuild()
    }

    protected override func Build() Blob {
        let density = Props.Density
        let columns = []DataGridColumn[ServiceRow]{
            DataGridColumn[ServiceRow]{
                Id: "name",
                Header: "Service",
                Value: (r ServiceRow) -> r.Name,
                Width: 200.0,
                MinWidth: 120.0,
                Sortable: true,
                Editable: true,
                Resizable: true,
            },
            DataGridColumn[ServiceRow]{
                Id: "region",
                Header: "Region",
                Value: (r ServiceRow) -> r.Region,
                Width: 120.0,
                MinWidth: 90.0,
                Sortable: true,
                Resizable: true,
            },
            DataGridColumn[ServiceRow]{
                Id: "status",
                Header: "Status",
                Value: (r ServiceRow) -> r.Status,
                Cell: (r ServiceRow) -> Badge(r.Status, statusTone(r.Status)).Build(),
                Width: 120.0,
                MinWidth: 96.0,
                Sortable: true,
                Resizable: true,
            },
            DataGridColumn[ServiceRow]{
                Id: "latency",
                Header: "Latency",
                Value: (r ServiceRow) -> "${r.LatencyMs} ms",
                Alignment: TextAlign.End,
                Width: 110.0,
                MinWidth: 88.0,
                Sortable: true,
                Resizable: true,
            },
            DataGridColumn[ServiceRow]{
                Id: "owner",
                Header: "Owner",
                Value: (r ServiceRow) -> r.Owner,
                Width: 180.0,
                MinWidth: 120.0,
                Sortable: true,
                Editable: true,
                EditPresentation: DataGridEditPresentation.Popover,
                Resizable: true,
            },
        }

        var rowsList IReadOnlyList[ServiceRow]? = nil
        var rowAtFn Func[int32, ServiceRow]? = nil
        var rowIndexFn Func[string, int32]? = nil
        if lazyMode {
            rowAtFn = (i int32) -> lazyRowAt(i)
            rowIndexFn = (id string) -> lazyRowIndex(id)
        } else {
            rowsList = buildSortedLiveRows()
        }

        let totalRows = lazyMode ? 100000 : liveRows.Count
        let selectedSummary = allSelected ? "All ${totalRows} selected" : "${selectedIds.Count} selected"

        let toolbar = Row{
            Gap: 14.0,
            AlignItems: AlignItems.Center,
            FlexWrap: FlexWrap.Wrap,
            Width: Length.Percent(100.0),
            ToggleSwitch{
                Value: lazyMode,
                Label: "100,000 Lazy Rows",
                Density: density,
                OnChange: (next bool) -> {
                    lazyMode = next
                    allSelected = false
                    selectedIds = []string{}
                    expandedIds = []string{}
                    rowVersion++
                    Rebuild()
                },
            },
            Checkbox{
                Value: multiSort,
                Label: "Multi-Sort",
                Density: density,
                OnChange: (next bool) -> {
                    multiSort = next
                    Rebuild()
                },
            },
            Checkbox{
                Value: fitColumns,
                Label: "Fit Columns",
                Density: density,
                OnChange: (next bool) -> {
                    fitColumns = next
                    Rebuild()
                },
            },
            Checkbox{
                Value: pinNameColumn,
                Label: "Pin Service Column",
                Density: density,
                OnChange: (next bool) -> {
                    pinNameColumn = next
                    Rebuild()
                },
            },
            Checkbox{
                Value: showRowHover,
                Label: "Row Hover",
                Density: density,
                OnChange: (next bool) -> {
                    showRowHover = next
                    Rebuild()
                },
            },
            Row{
                Gap: 6.0,
                AlignItems: AlignItems.Center,
                Text{Content: "Edit trigger:", FontSize: 12.0, Opacity: 0.8},
                ComboBox{
                    Items: []SelectionItem{
                        SelectionItem("selected", "Selected Click"),
                        SelectionItem("single", "Single Click"),
                        SelectionItem("double", "Double Click"),
                        SelectionItem("key", "Keyboard Only"),
                    },
                    SelectedId: editTriggerId,
                    Density: density,
                    AccessibilityName: "Cell edit trigger",
                    OnSelect: (id string) -> {
                        editTriggerId = id
                        Rebuild()
                    },
                    Style: Style{Width: 160.0},
                },
            },
        }

        let editTrigger = switch editTriggerId {
            case "single": DataGridEditTrigger.SingleClick
            case "double": DataGridEditTrigger.DoubleClick
            case "key": DataGridEditTrigger.KeyPress
            default: DataGridEditTrigger.SelectedClick
        }
        let editHint = switch editTrigger {
            case DataGridEditTrigger.SingleClick: "Click Service (inline) or Owner (popover) to edit."
            case DataGridEditTrigger.DoubleClick: "Double-click Service (inline) or Owner (popover) to edit."
            case DataGridEditTrigger.KeyPress: "Press F2 or Enter on Service (inline) or Owner (popover) to edit."
            default: "Click active Service (inline) or Owner (popover) cell to edit."
        }

        let grid = DataGrid[ServiceRow]{
            Key: lazyMode ? "services-grid-lazy" : "services-grid-live",
            Columns: columns,
            Rows: rowsList,
            RowCount: lazyMode ? 100000 : 0,
            RowAt: rowAtFn,
            RowIndex: rowIndexFn,
            RowKey: (r ServiceRow) -> r.Id,
            RowLabel: (r ServiceRow) -> r.Name,
            RowVersion: rowVersion,
            Sorts: sorts,
            MultiSort: multiSort,
            OnSortChange: (next IReadOnlyList[DataGridSortColumn]) -> {
                sorts = next
                Rebuild()
            },
            ColumnWidths: columnWidths,
            OnColumnWidthsChange: (next IReadOnlyDictionary[string, float64]) -> {
                columnWidths = next
                Rebuild()
            },
            FitColumnsToViewport: fitColumns,
            PinnedColumns: pinNameColumn ? []string{"name"} : nil,
            SelectionMode: SelectionMode.Multiple,
            ShowSelectionColumn: true,
            SelectedIds: selectedIds,
            AllSelected: allSelected,
            OnSelectionChange: (ids IReadOnlyList[string]) -> {
                selectedIds = ids
                allSelected = false
                Rebuild()
            },
            OnSelectAll: () -> {
                allSelected = !allSelected
                if !allSelected {
                    selectedIds = []string{}
                }
                Rebuild()
            },
            ValidateEdit: (edit DataGridCellEdit) -> validateCellEdit(edit),
            OnCellCommit: (edit DataGridCellEdit) -> commitCellEdit(edit),
            EditTrigger: editTrigger,
            ShowRowHover: showRowHover,
            RowDetail: (r ServiceRow) -> Row{
                Gap: 10.0,
                AlignItems: AlignItems.Center,
                Padding: Edges(8.0, 12.0),
                Width: Length.Percent(100.0),
                Badge(r.Status, statusTone(r.Status)),
                Text{Content: r.Notes, FlexShrink: 1.0, MinWidth: 0.0},
            },
            ExpandedIds: expandedIds,
            OnExpandedIdsChange: (ids IReadOnlyList[string]) -> {
                expandedIds = ids
                Rebuild()
            },
            Density: density,
            AccessibilityName: "Services data grid",
            Footer: Row{
                Gap: 12.0,
                AlignItems: AlignItems.Center,
                Padding: Edges(6.0, 10.0),
                Text{Content: "${totalRows} rows", FontSize: 12.0, Opacity: 0.8},
                Text{Content: selectedSummary, FontSize: 12.0, Opacity: 0.8},
                Text{Content: editHint, FontSize: 12.0, Opacity: 0.7},
            },
            Style: Style{Width: Length.Percent(100.0), Height: 420.0},
        }

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            Props.Section(
                "Service Inventory",
                "Sortable, resizable, pinnable, editable DataGrid[ServiceRow] with expandable details and 100k lazy mode.",
                Column{Gap: 12.0, Width: Length.Percent(100.0), toolbar, grid,}
            ),
        }
    }
}
