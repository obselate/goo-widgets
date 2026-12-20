package Goo.Widgets.Tests

import CultureInfo = System.Globalization.CultureInfo
import Goo
import Goo.Embedding
import Goo.Widgets
import System
import System.Collections.Generic
import Xunit

internal data struct Wave5Person {
    internal var Id string
    internal var Name string
    internal var Role string
}

@Collection("GooWindow")
public open class Wave5WidgetTests {
    @Fact
    public func VirtualItemsAndVirtualRowsRealizeVisibleWindows() {
        let items = [200]int32
        for i in 0 ... 200 {
            items[i] = i
        }
        let rowsState = VirtualRowsState[int32]()
        var builtTiles = 0
        var builtRows = 0

        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                Width: Length.Percent(100.0),
                Height: Length.Percent(100.0),
                VirtualItems[int32]{
                    Items: items,
                    ItemWidth: 100.0,
                    ItemHeight: 40.0,
                    ItemKey: (i int32) -> "tile-${i}",
                    ItemBuilder: (i int32) -> {
                        builtTiles++
                        return Text("Tile ${i}")
                    },
                    Style: Style{
                        Width: 320.0,
                        Height: 120.0,
                        FlexDirection: FlexDirection.Row,
                        FlexWrap: FlexWrap.Wrap,
                    },
                },
                VirtualRows[int32]{
                    Items: items,
                    EstimatedItemHeight: 32.0,
                    State: rowsState,
                    ItemKey: (i int32) -> "row-${i}",
                    ItemBuilder: (i int32) -> {
                        builtRows++
                        return Text("Row ${i}")
                    },
                    Style: Style{Width: 320.0, Height: 120.0,},
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.NotNull(harness.FindByText("Tile 0"))
        Assert.NotNull(harness.FindByText("Row 0"))
        Assert.True(builtTiles > 0 && builtTiles < 40)
        Assert.True(builtRows > 0 && builtRows < 25)
    }

    @Fact
    public func ListViewSupportsSectionsFilteringSelectionKeyboardAndDuplicateValidation() {
        var selectedId = "a"
        var invokedId = ""
        var query = ""
        let sections = []ListViewSection{
            ListViewSection(
                "primary",
                "Primary",
                []ListViewItem{ListViewItem("a", "Alpha", "First"), ListViewItem("b", "Beta", "Second"),}
            ),
            ListViewSection("other", "Other", []ListViewItem{ListViewItem("c", "Gamma", "Third")}),
        }

        let root = DelegateCell(
            () -> ListView{
                Sections: sections,
                SelectedId: selectedId,
                Query: query,
                AccessibilityName: "Items list",
                OnSelect: (id string) -> {
                    selectedId = id
                },
                OnInvoke: (id string) -> {
                    invokedId = id
                },
                Style: Style{Width: 320.0, Height: 240.0,},
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.NotNull(harness.FindByRole(AccessibilityRole.List))
        Assert.NotNull(harness.FindByName("Primary"))
        Assert.True(harness.Activate("Beta"))
        Assert.Equal("b", selectedId)

        Assert.True(harness.Focus("Items list"))
        harness.PressKey(Key.Down)
        harness.PressKey(Key.Enter)
        Assert.Equal("c", invokedId)

        query = "Gamma"
        root.TriggerRebuild()
        harness.Step()
        Assert.Null(harness.FindByName("Primary"))
        Assert.NotNull(harness.FindByName("Other"))

        let dupRoot = DelegateCell(
            () -> ListView{Items: []ListViewItem{ListViewItem("x", "One"), ListViewItem("x", "Two")}}
        )
        Assert.Throws[ArgumentException](
            () -> {
                using let _ = TestHarness(dupRoot)
            }
        )
    }

    @Fact
    public func TreeViewSupportsExpansionKeyboardChecksLazyLoadAndDuplicateValidation() {
        var expanded IReadOnlyList[string] = []string{}
        var selected = ""
        var loaded = ""
        var lastCheck TreeCheckChange = TreeCheckChange()
        let nodes = []TreeNode{
            TreeNode{
                Id: "root",
                Label: "Workspace",
                CheckState: AccessibilityChecked.False,
                Children: []TreeNode{
                    TreeNode{Id: "child", Label: "Program.gs", CheckState: AccessibilityChecked.False},
                },
            },
            TreeNode{Id: "lazy", Label: "Remote", HasChildren: true},
        }

        let root = DelegateCell(
            () -> TreeView{
                Nodes: nodes,
                ExpandedIds: expanded,
                SelectedId: selected,
                AccessibilityName: "Files tree",
                OnExpandedIdsChange: (next IReadOnlyList[string]) -> {
                    expanded = next
                },
                OnSelect: (id string) -> {
                    selected = id
                },
                OnCheckChange: (change TreeCheckChange) -> {
                    lastCheck = change
                },
                OnLoadChildren: (id string) -> {
                    loaded = id
                },
                Style: Style{Width: 320.0, Height: 240.0,},
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.NotNull(harness.FindByRole(AccessibilityRole.Tree))
        Assert.Null(harness.FindByName("Program.gs"))

        Assert.True(harness.Focus("Files tree"))
        harness.PressKey(Key.Right)
        Assert.Contains("root", expanded)
        Assert.NotNull(harness.FindByName("Program.gs"))

        harness.PressKey(Key.Space)
        Assert.Equal("root", lastCheck.Id)
        Assert.Equal(AccessibilityChecked.True, lastCheck.CheckState)

        harness.PressKey(Key.Down)
        harness.PressKey(Key.Down)
        harness.PressKey(Key.Right)
        Assert.Equal("lazy", loaded)

        let dupRoot = DelegateCell(() -> TreeView{Nodes: []TreeNode{TreeNode("dup", "A"), TreeNode("dup", "B")}})
        Assert.Throws[ArgumentException](
            () -> {
                using let _ = TestHarness(dupRoot)
            }
        )
    }

    @Fact
    public func ComboBoxSupportsSingleMultiSearchAndFreeTextCreate() {
        var selected = "gs"
        var multi IReadOnlyList[string] = []string{"gs"}
        var created = ""
        let options = []SelectionItem{SelectionItem("gs", "G#"), SelectionItem("cs", "C#"), SelectionItem("fs", "F#"),}

        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                Width: 320.0,
                ComboBox{
                    Label: "Primary language",
                    Items: options,
                    SelectedId: selected,
                    Searchable: true,
                    AllowFreeText: true,
                    OnSelect: (id string) -> {
                        selected = id
                    },
                    OnCreate: (text string) -> {
                        created = text
                    },
                },
                ComboBox{
                    Label: "Extra languages",
                    Items: options,
                    Multiple: true,
                    SelectedIds: multi,
                    OnSelectionChange: (ids IReadOnlyList[string]) -> {
                        multi = ids
                    },
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        let primary = harness.FindByName("Primary language")
        Assert.NotNull(primary)
        Assert.Equal(AccessibilityRole.ComboBox, primary!!.Role)
        Assert.True(harness.Activate("Primary language"))
        harness.Step()
        Assert.True(harness.Activate("C#"))
        Assert.Equal("cs", selected)

        Assert.True(harness.Activate("Primary language"))
        harness.Step()
        let search = harness.FindByRole(AccessibilityRole.SearchBox)
        Assert.NotNull(search)
        Assert.True(
            AccessibilityHost.PerformAction(
                harness.Window,
                search!!.Id,
                AccessibilityActionRequest(AccessibilityAction.Focus)
            )
        )
        harness.Step()
        harness.TypeText("Rust")
        harness.PressKey(Key.Enter)
        Assert.Equal("Rust", created)

        Assert.True(harness.Activate("Extra languages"))
        harness.Step()
        Assert.True(harness.Activate("F#"))
        Assert.Equal(2, multi.Count)
        Assert.Contains("fs", multi)

        let dupRoot = DelegateCell(
            () -> ComboBox{Items: []SelectionItem{SelectionItem("d", "One"), SelectionItem("d", "Two")}}
        )
        Assert.Throws[ArgumentException](
            () -> {
                using let _ = TestHarness(dupRoot)
            }
        )
    }

    @Fact
    public func CalendarDatePickerAndTimePickerHandleNavigationParsingAndSpinning() {
        let culture = CultureInfo.InvariantCulture
        var calDate DateOnly = DateOnly(2026, 6, 15)
        var pickedDate DateOnly? = DateOnly(2026, 6, 10)
        var invalidMsg = ""
        var pickedTime TimeOnly? = TimeOnly(23, 45)

        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                Width: 340.0,
                Calendar{
                    Value: calDate,
                    Culture: culture,
                    OnChange: (d DateOnly) -> {
                        calDate = d
                    },
                },
                DatePicker{
                    Label: "Due date",
                    Value: pickedDate,
                    Culture: culture,
                    OnChange: (d DateOnly?) -> {
                        pickedDate = d
                    },
                    OnInvalid: (msg string) -> {
                        invalidMsg = msg
                    },
                },
                TimePicker{
                    Label: "Start time",
                    Value: pickedTime,
                    Culture: culture,
                    Use24Hour: true,
                    MinuteIncrement: 15,
                    OnChange: (t TimeOnly?) -> {
                        pickedTime = t
                    },
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.NotNull(harness.FindByRole(AccessibilityRole.Grid))
        Assert.True(harness.Activate("Next month"))
        Assert.NotNull(harness.FindByText("July 2026"))
        Assert.True(harness.Activate(DateOnly(2026, 7, 4).ToString("D", culture)))
        Assert.Equal(DateOnly(2026, 7, 4), calDate)

        Assert.True(harness.Focus("Due date"))
        harness.PressKey(Key.A, KeyModifiers.Ctrl)
        harness.TypeText("not-a-date")
        harness.PressKey(Key.Enter)
        Assert.False(String.IsNullOrEmpty(invalidMsg))
        Assert.NotNull(harness.FindByRole(AccessibilityRole.Alert))

        Assert.True(harness.Activate("Open calendar"))
        harness.Step()
        Assert.True(harness.Activate(DateOnly(2026, 6, 20).ToString("D", culture)))
        Assert.Equal(DateOnly(2026, 6, 20), pickedDate)

        Assert.True(harness.PerformAction("Hour", AccessibilityActionRequest(AccessibilityAction.Increment)))
        Assert.Equal(TimeOnly(0, 45), pickedTime)
        Assert.True(harness.PerformAction("Minute", AccessibilityActionRequest(AccessibilityAction.Increment)))
        Assert.Equal(TimeOnly(0, 0), pickedTime)
        Assert.True(harness.Activate("Clear"))
        Assert.Null(pickedTime)
    }

    @Fact
    public func ColorPickerUpdatesColorViaModeWheelAndHexInput() {
        var current = Color.Rgb(255, 0, 0)
        var committed = Color.Black
        var mode = ColorMode.Oklch

        let root = DelegateCell(
            () -> ColorPicker{
                Value: current,
                Mode: mode,
                AccessibilityName: "Accent",
                OnChange: (c Color) -> {
                    current = c
                },
                OnCommit: (c Color) -> {
                    committed = c
                },
                OnModeChange: (m ColorMode) -> {
                    mode = m
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.True(harness.Activate("HSL"))
        Assert.Equal(ColorMode.Hsl, mode)

        Assert.True(harness.PerformAction("Accent color wheel", AccessibilityActionRequest.SetValue("120,100")))
        Assert.True(current.G > current.R && current.G > current.B)
        Assert.Equal(current, committed)

        Assert.True(harness.Focus("Hex color"))
        harness.PressKey(Key.A, KeyModifiers.Ctrl)
        harness.TypeText("#112233")
        harness.PressKey(Key.Enter)
        Assert.Equal(Color.Rgb(0x11, 0x22, 0x33), current)
    }

    @Fact
    public func DataGridSupportsTypedRowsSortingLazy100kResizeAndInlineEdit() {
        let rows = []Wave5Person{
            Wave5Person{Id: "p1", Name: "Ada", Role: "Engineer"},
            Wave5Person{Id: "p2", Name: "Grace", Role: "Architect"},
        }
        var sorts IReadOnlyList[DataGridSortColumn] = []DataGridSortColumn{}
        var selected = "p1"
        var widths IReadOnlyDictionary[string, float64] = Dictionary[string, float64]()
        var committedEdit DataGridCellEdit = DataGridCellEdit()
        var lazyFetches = 0

        let columns = []DataGridColumn[Wave5Person]{
            DataGridColumn[Wave5Person]{
                Id: "name",
                Header: "Name",
                Value: (r Wave5Person) -> r.Name,
                Width: 160.0,
                Sortable: true,
                Editable: true,
                Resizable: true,
            },
            DataGridColumn[Wave5Person]{Id: "role", Header: "Role", Value: (r Wave5Person) -> r.Role, Width: 160.0,},
        }

        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                Width: 500.0,
                Height: 500.0,
                DataGrid[Wave5Person]{
                    Columns: columns,
                    Rows: rows,
                    RowKey: (r Wave5Person) -> r.Id,
                    SelectedId: selected,
                    Sorts: sorts,
                    ColumnWidths: widths,
                    AccessibilityName: "Team grid",
                    OnSelect: (id string) -> {
                        selected = id
                    },
                    OnSortChange: (next IReadOnlyList[DataGridSortColumn]) -> {
                        sorts = next
                    },
                    OnColumnWidthsChange: (next IReadOnlyDictionary[string, float64]) -> {
                        widths = next
                    },
                    ValidateEdit: (edit DataGridCellEdit) -> String.IsNullOrWhiteSpace(edit.Value)
                    ? "Name required"
                    : nil,
                    OnCellCommit: (edit DataGridCellEdit) -> {
                        committedEdit = edit
                    },
                    Style: Style{Width: 480.0, Height: 200.0,},
                },
                DataGrid[Wave5Person]{
                    Columns: columns,
                    RowCount: 100000,
                    RowAt: (i int32) -> {
                        lazyFetches++
                        return Wave5Person{Id: "row-${i}", Name: "User ${i}", Role: "Member"}
                    },
                    RowKey: (r Wave5Person) -> r.Id,
                    RowIndex: (id string) -> id.StartsWith("row-") && Int32.TryParse(id.Substring(4), out var idx)
                    ? idx
                    : -1,
                    AccessibilityName: "Large grid",
                    Style: Style{Width: 480.0, Height: 200.0,},
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.NotNull(harness.FindByRole(AccessibilityRole.Grid))
        Assert.NotNull(harness.FindByText("Ada"))
        Assert.NotNull(harness.FindByText("User 0"))
        Assert.True(lazyFetches > 0 && lazyFetches < 200)

        Assert.True(harness.Activate("Name"))
        Assert.Single(sorts)
        Assert.Equal("name", sorts[0].ColumnId)
        Assert.Equal(SortDirection.Ascending, sorts[0].Direction)

        let resizer = harness.FindNode(n -> n.Role == AccessibilityRole.Slider)
        Assert.NotNull(resizer)
        Assert.True(
            AccessibilityHost.PerformAction(
                harness.Window,
                resizer!!.Id,
                AccessibilityActionRequest(AccessibilityAction.Increment)
            )
        )
        harness.Step()
        Assert.True(widths.ContainsKey("name") && widths["name"] > 160.0)

        Assert.True(harness.Focus("Team grid"))
        harness.PressKey(Key.Enter)
        harness.Step()
        harness.PressKey(Key.A, KeyModifiers.Ctrl)
        harness.PressKey(Key.Backspace)
        harness.PressKey(Key.Enter)
        harness.Step()
        Assert.NotNull(harness.FindByRole(AccessibilityRole.Alert))

        harness.TypeText("Ada Lovelace")
        harness.PressKey(Key.Enter)
        harness.Step()
        Assert.Equal("p1", committedEdit.Cell.RowId)
        Assert.Equal("name", committedEdit.Cell.ColumnId)
        Assert.Equal("Ada Lovelace", committedEdit.Value)
    }

    @Fact
    public func DataGridEditTriggerAndShowRowHoverConfigureEditingAndHover() {
        let rows = []Wave5Person{Wave5Person{Id: "p1", Name: "Ada", Role: "Engineer"},}
        let columns = []DataGridColumn[Wave5Person]{
            DataGridColumn[Wave5Person]{
                Id: "name",
                Header: "Name",
                Value: (r Wave5Person) -> r.Name,
                Width: 160.0,
                Editable: true,
            },
        }
        var committed = ""

        let singleRoot = DelegateCell(
            () -> DataGrid[Wave5Person]{
                Columns: columns,
                Rows: rows,
                RowKey: (r Wave5Person) -> r.Id,
                EditTrigger: DataGridEditTrigger.SingleClick,
                ShowRowHover: false,
                AccessibilityName: "Single click grid",
                OnCellCommit: (edit DataGridCellEdit) -> {
                    committed = edit.Value
                },
                Style: Style{Width: 320.0, Height: 140.0},
            }
        )
        using let singleHarness = TestHarness(singleRoot)
        singleHarness.Step()
        Assert.NotNull(singleHarness.FindByText("Ada"))
        Assert.True(singleHarness.Focus("Single click grid"))
        singleHarness.PressKey(Key.F2)
        singleHarness.Step()
        singleHarness.PressKey(Key.A, KeyModifiers.Ctrl)
        singleHarness.TypeText("Grace")
        singleHarness.PressKey(Key.Enter)
        singleHarness.Step()
        Assert.Equal("Grace", committed)

        let keyOnlyRoot = DelegateCell(
            () -> DataGrid[Wave5Person]{
                Columns: columns,
                Rows: rows,
                RowKey: (r Wave5Person) -> r.Id,
                EditTrigger: DataGridEditTrigger.KeyPress,
                ShowRowHover: false,
                AccessibilityName: "Key only grid",
                Style: Style{Width: 320.0, Height: 140.0},
            }
        )
        using let keyOnlyHarness = TestHarness(keyOnlyRoot)
        keyOnlyHarness.Step()
        Assert.NotNull(keyOnlyHarness.FindByText("Ada"))
    }
}
