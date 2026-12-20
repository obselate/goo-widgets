# Using Goo Widgets

Goo Widgets `0.24.0` targets `net10.0` and `net11.0`, depends on `Goo 0.34.0`, and works from G#, C#, F#, and VB.NET.

## Composition Model

Every public widget lives in the single `Goo.Widgets` namespace as a `public data struct` descriptor with `get` and `init` properties, a parameterless constructor (plus positional constructors on common widgets), `Build() Blob`, and an implicit conversion to `Goo.Blob`.

Drop widgets directly into Goo containers (`Column`, `Row`, `Container`) or content slots. Call `.Build()` explicitly in F# or where a `Blob` is required without implicit conversion.

### Common Options

Most widgets share these properties:

| Option | Type | Purpose |
| --- | --- | --- |
| `Key` | `string?` | Stable reconciliation key for dynamic siblings and mounted widget state |
| `Handle` | `ElementHandle?` | Binds the widget root or primary focusable element for focus, scrolling, anchoring, and metrics |
| `Class` | `string?` | Space-separated `Goo.Theme` class names merged onto the root element |
| `Style` | `Style?` | `Element.Style` override applied to the root element |
| `Density` | `Density` | Height, padding, and gap preset (`Compact`, `Standard`, `Comfortable`, `Touch`) |
| `Disabled` | `bool` | Rejects interaction and applies disabled styling and accessibility state |
| `AccessibilityName` | `string?` | Accessible name override when visible text is absent or insufficient |

Complex multi-part widgets also expose named part `Style?` overrides (such as `TrackStyle`/`FillStyle`/`ThumbStyle` on `Slider`, `HeaderStyle`/`RowStyle`/`CellStyle` on `DataGrid[TRow]`, `EntryStyle` on text fields, and `PopupStyle` on pickers) and pure `Blob` content slots (`Leading`, `Trailing`, `Header`, `Footer`, `Content`).

### Cross-Language Usage

All event callbacks use standard CLR delegates (`Action?` and `Action[T]?`), and collection inputs use `IReadOnlyList[T]` and `IReadOnlyDictionary[K, V]`.

```gsharp
import Goo
import Goo.Widgets

class SettingsCell : Cell {
    private var volume float64 = 50.0

    protected override func Build() Blob {
        return Card{
            Title: "Audio",
            Content: Column{
                Gap: 10.0,
                Slider{
                    Label: "Output gain",
                    Value: volume,
                    Minimum: 0.0,
                    Maximum: 100.0,
                    Step: 5.0,
                    ShowTicks: true,
                    ShowValue: true,
                    OnChange: (next float64) -> {
                        volume = next
                    },
                },
                ActionButton("Reset", () -> {
                    volume = 50.0
                }, ButtonVariant.Outline),
            },
        }
    }
}
```

```csharp
using Goo;
using Goo.Widgets;

Blob view = new Card
{
    Title = "Audio",
    Content = new Column(
        new Slider { Label = "Output gain", Value = volume, Maximum = 100.0, OnChange = SetVolume },
        new ActionButton("Reset", Reset, ButtonVariant.Outline)
    ) { Gap = 10.0 },
};
```

```fsharp
open System
open Goo
open Goo.Widgets

let view : Blob =
    Card(
        Title = "Audio",
        Content = ActionButton("Reset", Action(reset), ButtonVariant.Outline).Build()
    ).Build()
```

```vb
Imports Goo
Imports Goo.Widgets

Dim view As Blob = New Card With {
    .Title = "Audio",
    .Content = New ActionButton("Reset", AddressOf Reset, ButtonVariant.Outline)
}
```

## Controlled and Uncontrolled State

Stateful widgets accept controlled values (`Value`, `SelectedId`, `SelectedIds`, `Open`, `Expanded`, `Query`) and emit change callbacks (`OnChange`, `OnSelect`, `OnSelectionChange`, `OnOpenChange`, `OnExpandedChange`, `OnQueryChange`). Input callbacks rebuild the owning `Cell` automatically. Call `Rebuild()` manually after state changes triggered by timers, async work, `Post`, or external subscriptions.

Several widgets also run uncontrolled when their state properties are omitted:

- `TextField`: omit `Value` and optionally set `DefaultValue`
- `SearchList`, `CommandPalette`: omit `Query` for local filtering
- `ComboBox`: omit `Open` and/or `Query` for local popup and filter state
- `DatePicker`, `MenuButton`: omit `Open` for local popup state
- `TreeView`, `NavigationRail`: omit `ExpandedIds` or `ExpandedGroupIds` for local branch expansion

## Theming, Density, Tone, and RTL

Widgets inherit the active `Goo.Theme` from `Window.Theme` or `Theme.Scope(theme, () -> ...)`. When no theme is attached (`Theme == nil`), widgets render with a built-in fallback theme that adapts to light, dark, and high-contrast system preferences.

### Shared Enums

| Enum | Values |
| --- | --- |
| `Tone` | `Neutral`, `Info`, `Success`, `Warning`, `Danger` |
| `Density` | `Compact`, `Standard`, `Comfortable`, `Touch` |
| `SelectionMode` | `None`, `Single`, `Multiple` |
| `SortDirection` | `None`, `Ascending`, `Descending` |

### Theme Tokens

Widgets read optional color and metric tokens from `Goo.Theme` via `SetColor` and `SetMetric`, and emit semantic `Class` names that match `SetClass`.

| Category | Keys |
| --- | --- |
| Surface colors (`SetColor`) | `canvas`, `panel`, `raised`, `overlay`, `field`, `sunken`, `hover`, `pressed`, `active` |
| Border and text colors (`SetColor`) | `border`, `input-border`, `text`, `muted-text`, `disabled-text` |
| Accent and tone colors (`SetColor`) | `accent`, `on-accent`, `accent-hover`, `accent-pressed`, `focus`, `link`, `info`, `info-fill`, `success`, `success-fill`, `warning`, `warning-fill`, `danger`, `danger-fill`, `danger-quiet` |
| Metrics (`SetMetric`) | `spacing` (`4`), `control-height` (`32`), `control-padding` (`12`), `control-gap` (`8`), `panel-padding` (`16`), `control-radius` (`6`), `panel-radius` (`10`), `border-width` (`1`), `focus-ring-width` (`2`), `focus-ring-offset` (`2`), `disabled-opacity` (`0.5`), `font-size` (`14`), `caption-font-size` (`12`), `heading-font-size` (`18`), `heading-font-weight` (`600`), `label-font-weight` (`500`), `line-height` (`1.4`), `transition-ms` (`0`), `motion-fast-ms` (`120`), `motion-normal-ms` (`200`), `spinner-period-ms` (`1000`) |
| Semantic classes (`SetClass`) | `card`, `panel`, `well`, `overlay`, `primary`, `outline`, `ghost`, `subtle`, `link`, `danger`, `selected`, `muted`, `info`, `success`, `warning` |

### Right-to-Left Layout

Set `Direction: Direction.RightToLeft` on `Goo.Theme` to mirror layout edges, padding, chevrons, drawers, breadcrumbs, tabs, sliders, and tree indentation.

## Surfaces, Display, and Feedback

| Widget | Supporting Types | Key Options |
| --- | --- | --- |
| `Card` | `CardVariant` (`Card`, `Panel`, `Frame`, `Well`) | `Variant`, `Title`, `Subtitle`, `HeaderAction`, `Content`, `Children`, `Footer`, `OnClick`, `Disabled` |
| `EmptyState` | | `Icon`, `Title`, `Description`, `Action`, `HeadingLevel` (`1..6`) |
| `Kbd` | `KeyChord`, `KbdPlatform` (`Auto`, `Windows`, `MacOS`, `Linux`) | `Keys`, `Keycaps`, `Shortcut`, `Platform`, `Kbd.Format(...)` |
| `Badge` | `StatusState` (`Idle`, `Running`, `Waiting`, `Done`, `Failed`, `Offline`) | `Content`, `Count`, `MaxCount` (default `99`), `Status`, `Tone`, `Anchor` (overlay badge on a child `Blob`), `Live` |
| `Chip` | | `Label`, `Leading`, `Tone`, `Selected`, `OnClick`, `OnRemove`, `RemoveLabel` |
| `Avatar` | `StatusState` | `Source` (`ImageSource?`), `FallbackText`, `Fallback`, `Size`, `Fit`, `Presence`, `Tone` |
| `AvatarGroup` | | `Items` (`IReadOnlyList[Avatar]`), `Max`, `Size`, `Overlap`, `OnSelect` |
| `Banner` | `BannerVariant` (`Filled`, `Rule`, `Inline`, `Bar`) | `Variant`, `Tone`, `Title`, `Content`, `Body`, `Icon`, `Action`, `OnDismiss`, `Live` |
| `ProgressBar` | | `Value` (`float64`, clamped to `0..1`), `Tone`, `ValueText`, `FillStyle` |
| `Spinner` | `SpinnerVariant` (`Dots`, `Ring`, `Bars`) | `Variant`, `Size`, `Tone`, `Label`, `AccessibilityName` |
| `Skeleton` | `SkeletonVariant` (`Rectangle`, `Circle`, `Text`) | `Variant`, `Size`, `Lines`, `Animated` |

```gsharp
Badge{
    Count: 12,
    Tone: Tone.Danger,
    Anchor: IconButton{Icon: bellIcon, AccessibilityName: "Notifications", Variant: ButtonVariant.Outline},
}
```

## Actions and Choices

| Widget | Supporting Types | Key Options |
| --- | --- | --- |
| `ActionButton` | `ButtonVariant` (`Default`, `Primary`, `Outline`, `Ghost`, `Subtle`, `Link`, `Danger`) | `Content`, `Variant`, `Density`, `Leading`, `Trailing`, `Shortcut`, `Pressed`, `Loading`, `OnClick` |
| `IconButton` | `ButtonVariant` | `Icon`, `Variant` (defaults to `Ghost`), `Density`, `Active`, `Loading`, `OnClick`, `AccessibilityName` |
| `ToggleButton` | `ButtonVariant` | `Content`, `Value`, `OnChange`, `Variant`, `Density`, `Leading`, `Trailing` |
| `Checkbox` | | `Value` (`bool`), `Indeterminate`, `OnChange`, `Label`, `Description`, `Card`, `Density`, `IndicatorStyle` |
| `ToggleSwitch` | | `Value`, `OnChange`, `Label`, `Description`, `Density`, `TrackStyle`, `ThumbStyle` |
| `RadioButton` | | `Value`, `OnChange`, `Label`, `Description`, `Card`, `Density`, `IndicatorStyle` |
| `RadioGroup` | `RadioOption` (`Id`, `Label`, `Description`, `Disabled`) | `Items`, `SelectedId`, `OnSelect`, `Orientation`, `Card`, `Density`, `ItemStyle` |
| `ToggleGroup` | `ToggleOption` (`Id`, `Label`, `Leading`, `Disabled`), `ToggleGroupVariant` (`Segmented`, `Toolbar`, `Chips`) | `Items`, `Variant`, `Multiple`, `SelectedId`, `OnSelect`, `SelectedIds`, `OnSelectionChange`, `Orientation`, `Stretch`, `Density`, `ItemStyle` |
| `Stepper` | | `Steps` (`IReadOnlyList[string]`), `Value` (active index), `OnChange`, `Tone`, `Density`, `StepStyle` |
| `RatingControl` | | `Value`, `Maximum`, `Step` (`0.5` or `1.0`), `FormatValue`, `ReadOnly`, `OnChange`, `Density` |

## Form, Text, and Scalar Inputs

| Widget | Supporting Types | Key Options |
| --- | --- | --- |
| `FormField` | | `Label`, `Description`, `Error`, `Required`, `Invalid`, `LabelFor` (`ElementHandle?`), `Content` |
| `TextField` | | `Value`, `DefaultValue`, `Placeholder`, `Label`, `Description`, `Error`, `Required`, `Invalid`, `ReadOnly`, `MaxLength`, `Clearable`, `Password`, `RevealPassword` (click toggle), `PeekPassword` (press and hold), `Leading`, `Trailing`, `PrefixAddon`, `SuffixAddon`, `InputOptions`, `ContentDirection`, `OnChange`, `OnSubmit`, `OnCommit`, `EntryStyle` |
| `TextArea` | | `Value`, `Controller`, `Layers`, `Placeholder`, `Label`, `Description`, `Error`, `Required`, `Invalid`, `ReadOnly`, `Wrap`, `MinimumRows`, `MaximumRows`, `MaxLength`, `SubmitOnEnter`, `AcceptsTab`, `InputOptions`, `OnChange`, `OnSubmit`, `OnCancel`, `EditorStyle` |
| `NumberInput` | | `Value`, `Minimum`, `Maximum`, `Step`, `PageStep`, `Format`, `Parse`, `ScrubLabel`, `ShowSpinButtons`, `Prefix`, `Suffix`, `Label`, `Description`, `Error`, `Required`, `Invalid`, `ReadOnly`, `OnChange`, `OnCommit`, `EntryStyle` |
| `TokenInput` | | `Value` (`IReadOnlyList[string]`), `OnChange`, `Suggestions`, `Separators`, `Validate`, `Placeholder`, `Label`, `Description`, `Error`, `ReadOnly`, `EntryStyle` |
| `SearchList` | `SelectionItem` (`Id`, `Label`, `Detail`, `Leading`, `Disabled`) | `Items`, `SelectedId`, `OnSelect`, `Query`, `OnQueryChange`, `Placeholder`, `EmptyText`, `RowHeight`, `Density`, `EntryStyle`, `RowStyle` |
| `Slider` | | `Value`, `Minimum`, `Maximum`, `Step`, `ShowTicks`, `ShowValue`, `FormatValue`, `Orientation`, `Tone`, `Label`, `ReadOnly`, `OnChange`, `OnCommit`, `TrackStyle`, `FillStyle`, `ThumbStyle` |

## Pickers and Color

| Widget | Supporting Types | Key Options |
| --- | --- | --- |
| `ComboBox` | `SelectionItem` | `Items`, `SelectedId`, `OnSelect`, `Multiple`, `SelectedIds`, `OnSelectionChange`, `Searchable`, `Query`, `OnQueryChange`, `SearchPlaceholder`, `AllowFreeText`, `FormatCreateText`, `OnCreate`, `EmptyText`, `Placeholder`, `Open`, `OnOpenChange`, `Placement`, `MatchTriggerWidth`, `PopupHeight`, `RowHeight`, `Clearable`, `Label`, `Description`, `Error`, `Required`, `Invalid`, `TriggerStyle`, `PopupStyle`, `RowStyle` |
| `Calendar` | | `Value` (`DateOnly?`), `OnChange`, `Month`, `OnMonthChange`, `Minimum`, `Maximum`, `IsDateDisabled`, `Culture`, `FirstDayOfWeek`, `Today`, `ReadOnly`, `OnEscape`, `HeaderStyle`, `DayStyle` |
| `DatePicker` | | `Value` (`DateOnly?`), `OnChange`, `OnInvalid`, `Minimum`, `Maximum`, `IsDateDisabled`, `Culture`, `FirstDayOfWeek`, `Today`, `Format`, `Parse`, `InvalidMessage`, `AllowEmpty`, `Clearable`, `Placeholder`, `Open`, `OnOpenChange`, `Placement`, `Label`, `Description`, `Error`, `Required`, `Invalid`, `ReadOnly`, `CalendarStyle`, `PopupStyle` |
| `TimePicker` | | `Value` (`TimeOnly?`), `OnChange`, `Use24Hour`, `MinuteIncrement`, `Culture`, `AllowEmpty`, `Clearable`, `Label`, `Description`, `Error`, `Required`, `Invalid`, `ReadOnly`, `SegmentStyle` |
| `ColorPicker` | `ColorMode` (`Oklch`, `Hsl`, `Hsv`) | `Value` (`Goo.Color`), `OnChange`, `OnCommit`, `Mode`, `OnModeChange`, `Compact`, `ShowAlpha`, `ShowHexInput`, `WheelSize`, `MarkerSize`, `ReadOnly`, `WheelStyle`, `SliderStyle`, `SwatchStyle` |

```gsharp
ComboBox{
    Label: "Region",
    Items: []SelectionItem{
        SelectionItem("us-east", "US East", "Virginia"),
        SelectionItem("eu-central", "EU Central", "Frankfurt"),
    },
    SelectedId: regionId,
    Searchable: true,
    Clearable: true,
    OnSelect: (id string) -> {
        regionId = id
    },
}
```

## Layout Chrome, Overlays, and Navigation

| Widget | Supporting Types | Key Options |
| --- | --- | --- |
| `AppBar` | | `Title`, `Subtitle`, `HeadingLevel`, `Leading`, `Trailing` |
| `ListRow` | | `Title`, `Caption`, `Leading`, `Trailing`, `Actions`, `ShowActionsOnHover`, `Selected`, `OnClick`, `Density` |
| `Disclosure` | | `Label`, `Expanded`, `OnExpandedChange`, `Content`, `HeaderStyle`, `ContentStyle` |
| `SplitPane` | `SplitUnit` (`Ratio`, `Pixels`) | `First`, `Second`, `Value`, `OnChange`, `OnCommit`, `Unit`, `Orientation`, `MinimumFirst`, `MinimumSecond`, `Step`, `DividerStyle` |
| `Drawer` | | `Open`, `OnOpenChange`, `Content`, `Modal`, `FromEnd` |
| `StatusBar` | `StatusBarItem` (`Id`, `Text`, `Icon`, `Tooltip`, `Busy`, `Priority`, `OnClick`, `MenuItems`, `OnMenuSelect`, `Disabled`) | `Start`, `End`, `ItemStyle` |
| `WindowChrome` | | `Title`, `Leading`, `Trailing`, `IsMaximized`, `ShowMinimize`, `ShowMaximize`, `ShowClose`, `EnableDoubleClick`, `OnMinimize`, `OnMaximize`, `OnRestore`, `OnClose` |
| `Popover` | | `Open`, `OnOpenChange`, `OnDismiss`, `Anchor` (`ElementHandle?`), `AnchorRect`, `WindowPoint` (`Point?`), `Placement`, `DismissOnOutsideClick`, `TakeFocus`, `InitialFocus`, `Overlays`, `Role`, `Content` |
| `Tooltip` | | `Target`, `Text`, `Content`, `Placement`, `Delay` (`TimeSpan?`), `FollowCursor`, `BubbleStyle` |
| `HoverCard` | | `Target`, `Content`, `Placement`, `OpenDelay` (`TimeSpan?`), `CloseDelay` (`TimeSpan?`), `Style` |
| `Dialog` | `DialogPreset` (`Confirm`, `Destructive`, `Form`, `Custom`), `DialogDismissPolicy` (`Default`, `Explicit`) | `Open`, `OnOpenChange`, `Preset`, `DismissPolicy`, `Tone`, `Title`, `Header`, `Content`, `Footer`, `ConfirmText`, `CancelText`, `ConfirmDisabled`, `OnConfirm`, `OnCancel`, `Fullscreen`, `InitialFocus`, `Style` |
| `ToastHost` | `ToastItem` (`Id`, `Title`, `Description`, `Tone`, `ActionLabel`, `OnAction`, `Duration`), `ToastPlacement` (`TopLeft`, `TopRight`, `BottomLeft`, `BottomRight`) | `Items`, `Placement`, `MaxVisible`, `OnDismiss`, `ToastStyle` |
| `Menu` | `MenuItem` (`Id`, `Label`, `Leading`, `Shortcut`, `Checked`, `Disabled`, `Children`, `OnClick`, `MenuItem.Divider(id)`) | `Open`, `OnOpenChange`, `Anchor`, `WindowPoint`, `Placement`, `Items`, `InitialFocusId`, `OnSelect`, `ItemStyle` |
| `MenuButton` | `MenuItem`, `ButtonVariant` | `Content`, `Leading`, `Trailing`, `Trigger` (custom trigger), `Variant`, `Items`, `Open`, `OnOpenChange`, `Placement`, `OnSelect`, `OnPrimaryClick` (split button mode), `ArrowAccessibilityName`, `Loading`, `MenuStyle` |
| `TabBar` | `NavigationItem`, `TabPlacement` (`Top`, `Bottom`, `Start`, `End`), `TabActivation` (`Automatic`, `Manual`), `TabReorder` (`Id`, `Index`) | `Items`, `SelectedId`, `OnSelect`, `Placement`, `Activation`, `PinnedIds`, `DirtyIds`, `PreviewId`, `OverflowMenu`, `OnClose`, `OnAdd`, `OnReorder`, `TabStyle` |
| `Breadcrumb` | `BreadcrumbItem` (`Id`, `Label`, `Icon`) | `Items`, `OnSelect`, `KeepStart`, `KeepEnd`, `SiblingItems` (`Func[string, IReadOnlyList[BreadcrumbItem]]?`), `ItemStyle` |
| `NavigationRail` | `NavigationItem` (`Id`, `Label`, `Icon`, `Badge`, `Disabled`), `NavigationGroup` (`Id`, `Label`, `Items`) | `Items`, `Groups`, `BottomItems`, `SelectedId`, `OnSelect`, `Expanded`, `ExpandedGroupIds`, `OnExpandedGroupIdsChange`, `ItemStyle` |
| `CommandPalette` | `CommandItem` (`Id`, `Label`, `Detail`, `Shortcut`, `GroupId`, `Leading`, `Disabled`), `CommandGroup` (`Id`, `Label`) | `Open`, `OnOpenChange`, `Items`, `Groups`, `RecentIds`, `Query`, `OnQueryChange`, `OnSelect`, `Placeholder`, `EmptyText`, `Style`, `ItemStyle` |

### Overlay Hosting Notes

- `Popover`, `Tooltip`, `HoverCard`, `Dialog`, `Drawer` (when `Modal: true`), `ToastHost`, `Menu`, `MenuButton`, `ComboBox`, `DatePicker`, and `CommandPalette` mount directly into the owning `Window`'s portal layer without extra host setup.
- Non-modal overlays (`ToastHost`, `Tooltip`, `HoverCard`, and `Popover` with `DismissOnOutsideClick: false`) clear the theme's portal scrim so background controls stay clear and interactive.
- When importing both `Goo` and `Goo.Widgets`, qualify or alias `Goo.Widgets.MenuItem` (for example `import MenuItem = Goo.Widgets.MenuItem` in G#) because `Goo 0.34.0` also defines `Goo.MenuItem` for native menus.

## Data Views, Virtualization, and DataGrid

| Widget | Supporting Types | Key Options |
| --- | --- | --- |
| `VirtualItems[T]` | | `Items`, `ItemWidth`, `ItemHeight`, `ItemKey`, `ItemBuilder`, `ScrollbarX`, `ScrollbarY`, `Accessibility` |
| `VirtualRows[T]` | `VirtualRowsState[T]` | `Items`, `EstimatedItemHeight`, `ItemKey`, `ItemBuilder`, `FollowEnd`, `Version`, `State`, `ScrollbarY`, `Accessibility` |
| `ListView` | `ListViewItem` (`Id`, `Label`, `Caption`, `Leading`, `Trailing`, `Unread`, `Count`, `Disabled`), `ListViewSection` (`Id`, `Label`, `Items`) | `Items`, `Sections`, `Query`, `SelectionMode`, `SelectedId`, `SelectedIds`, `OnSelect`, `OnSelectionChange`, `OnInvoke`, `RowHeight`, `EmptyContent`, `ViewportHandle`, `RowStyle` |
| `TreeView` | `TreeNode` (`Id`, `Label`, `Content`, `Leading`, `Trailing`, `Children`, `HasChildren`, `CheckState`, `Disabled`), `TreeCheckChange` (`Id`, `CheckState`), `TreeDropRequest` (`SourceIds`, `TargetId`, `Position`), `TreeDropPosition` (`Before`, `Into`, `After`) | `Nodes`, `ExpandedIds`, `OnExpandedIdsChange`, `SelectionMode`, `SelectedId`, `SelectedIds`, `OnSelect`, `OnSelectionChange`, `OnInvoke`, `ExpandOnActivate`, `OnCheckChange`, `LoadingIds`, `OnLoadChildren`, `OnRename`, `OnDrop`, `Virtualize`, `RowHeight`, `Indent`, `ViewportHandle`, `RowStyle` |
| `DataGrid[TRow]` | `DataGridColumn[TRow]`, `DataGridSortColumn`, `DataGridCellAddress`, `DataGridCellEdit`, `DataGridEditContext`, `DataGridEditPresentation` (`Inline`, `Popover`), `DataGridEditTrigger` (`DoubleClick`, `SingleClick`, `SelectedClick`, `KeyPress`) | Materialized `Rows` or lazy `RowCount` + `RowAt` + `RowIndex` + `RowVersion`, `RowKey`, `RowLabel`, `RowDisabled`, `RowIsGroup`, `FullWidthRow`, `Columns`, `Sorts`, `MultiSort`, `OnSortChange`, `ColumnWidths`, `OnColumnWidthsChange`, `OnColumnWidthsCommit`, `FitColumnsToViewport`, `VirtualizeColumns`, `PinnedColumns`, `ColumnOrder`, `OnColumnOrderChange`, `SelectionMode`, `ShowSelectionColumn`, `SelectedId`, `SelectedIds`, `AllSelected`, `OnSelect`, `OnSelectionChange`, `OnSelectAll`, `OnCopy`, `ActiveCell`, `OnActiveCellChange`, `OnRowClick`, `OnRowInvoke`, `RowDetail`, `ExpandedIds`, `OnExpandedIdsChange`, `ExpandedGroupIds`, `OnExpandedGroupIdsChange`, `RowHeader`, `CanEdit`, `ValidateEdit`, `OnCellCommit`, `OnEditCancel`, `EditTrigger`, `ShowRowHover`, `RowHeight`, `EstimatedRowHeight`, `AutoRowHeight`, `MaxRowHeight`, `RowHeightFor`, `HeaderHeight`, `FilterHeight`, `EmptyContent`, `Footer`, `ScrollbarX`, `ScrollbarY`, `ViewportHandle`, `HeaderStyle`, `RowStyle`, `CellStyle` |

### Typed DataGrid Example

```gsharp
DataGrid[ServiceRow]{
    Columns: []DataGridColumn[ServiceRow]{
        DataGridColumn[ServiceRow]{
            Id: "name",
            Header: "Service",
            Value: (r ServiceRow) -> r.Name,
            Width: 200.0,
            Sortable: true,
            Editable: true,
            Resizable: true,
        },
        DataGridColumn[ServiceRow]{
            Id: "status",
            Header: "Status",
            Value: (r ServiceRow) -> r.Status,
            Cell: (r ServiceRow) -> Badge(r.Status, Tone.Success).Build(),
            Width: 120.0,
            Sortable: true,
        },
    },
    Rows: services,
    RowKey: (r ServiceRow) -> r.Id,
    Sorts: sorts,
    OnSortChange: (next IReadOnlyList[DataGridSortColumn]) -> {
        sorts = next
    },
    EditTrigger: DataGridEditTrigger.SelectedClick,
    ShowRowHover: true,
    ValidateEdit: (edit DataGridCellEdit) -> String.IsNullOrWhiteSpace(edit.Value) ? "Required" : nil,
    OnCellCommit: (edit DataGridCellEdit) -> commitEdit(edit),
    Style: Style{Width: Length.Percent(100.0), Height: 360.0},
}
```

For large datasets (100k+ rows), omit `Rows` and pass `RowCount`, `RowAt: (index int32) -> ...`, and optional `RowIndex: (id string) -> ...`. Increment `RowVersion` whenever external row data mutates in place.
