package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Controls how pointer or keyboard actions initiate cell editing in a DataGrid.
public enum DataGridEditTrigger {
    /// Double-clicking an editable cell, or pressing F2 or Enter on the active cell, enters edit mode.
    DoubleClick,
    /// A single click on any editable cell enters edit mode immediately.
    SingleClick,
    /// Clicking an editable cell that is already active enters edit mode.
    SelectedClick,
    /// Only keyboard commands (F2, Enter, or printable text) enter edit mode; pointer clicks only select.
    KeyPress,
}

/// Describes one column sort entry in precedence order.
public data struct DataGridSortColumn {
    private var columnId string = ""
    private var direction SortDirection

    /// Initializes an empty sort descriptor.
    public init() { }

    /// Initializes a sort descriptor with a column identifier and sort direction.
    public init(columnId string, direction SortDirection = SortDirection.Ascending) {
        this.columnId = columnId ?? ""
        this.direction = direction
    }

    /// Gets or initializes the stable column identifier to sort.
    public prop ColumnId string {
        get -> columnId;
        init -> columnId = value ?? ""
    }

    /// Gets or initializes the requested sort direction for the column.
    public prop Direction SortDirection {
        get -> direction;
        init -> direction = value
    }
}

/// Identifies one grid cell by its stable row and column identifiers.
public data struct DataGridCellAddress {
    private var rowId string = ""
    private var columnId string = ""

    /// Initializes an empty cell address.
    public init() { }

    /// Initializes a cell address with stable row and column identifiers.
    public init(rowId string, columnId string) {
        this.rowId = rowId ?? ""
        this.columnId = columnId ?? ""
    }

    /// Gets or initializes the stable row identifier.
    public prop RowId string {
        get -> rowId;
        init -> rowId = value ?? ""
    }

    /// Gets or initializes the stable column identifier.
    public prop ColumnId string {
        get -> columnId;
        init -> columnId = value ?? ""
    }
}

/// Describes one column in a typed DataGrid.
public data struct DataGridColumn[TRow] {
    private var id string = ""
    private var header string?
    private var headerContent Blob?
    private var filter Blob?
    private var valueSelector Func[TRow, string]?
    private var cell Func[TRow, Blob]?
    private var width float64?
    private var flex float64?
    private var minWidth float64?
    private var maxWidth float64?
    private var autoWidth bool
    private var autoWidthSample Blob?
    private var resizable bool?
    private var alignment TextAlign
    private var sortable bool
    private var editable bool
    private var multiline bool
    private var editPresentation DataGridEditPresentation
    private var editor Func[TRow, DataGridEditContext, Blob]?

    /// Initializes an empty column definition.
    public init() { }

    /// Initializes a column definition with an identifier, header label, optional value selector, and optional fixed width.
    public init(id string, header string, value Func[TRow, string]? = nil, width float64? = nil) {
        this.id = id ?? ""
        this.header = header
        this.valueSelector = value
        this.width = width
    }

    /// Gets or initializes the stable, non-empty, unique column identifier.
    public prop Id string {
        get -> id;
        init -> id = value ?? ""
    }

    /// Gets or initializes the header text. Nil falls back to Id.
    public prop Header string? {
        get -> header;
        init -> header = value
    }

    /// Gets or initializes custom header content. Nil renders the default header text and sort indicator.
    public prop HeaderContent Blob? {
        get -> headerContent;
        init -> headerContent = value
    }

    /// Gets or initializes optional filter content displayed in the filter row below the header.
    public prop Filter Blob? {
        get -> filter;
        init -> filter = value
    }

    /// Gets or initializes the raw cell text selector used by default cell rendering, accessibility, and editing.
    public prop Value Func[TRow, string]? {
        get -> valueSelector;
        init -> valueSelector = value
    }

    /// Gets or initializes a custom cell content factory. Nil renders text from Value.
    public prop Cell Func[TRow, Blob]? {
        get -> cell;
        init -> cell = value
    }

    /// Gets or initializes the fixed column width in layout units. Nil participates in flex distribution.
    public prop Width float64? {
        get -> width;
        init -> width = value
    }

    /// Gets or initializes the positive relative flex weight when Width is nil. Nil resolves to 1.
    public prop Flex float64? {
        get -> flex;
        init -> flex = value
    }

    /// Gets or initializes the minimum column width in layout units. Nil resolves to 60.
    public prop MinWidth float64? {
        get -> minWidth;
        init -> minWidth = value
    }

    /// Gets or initializes the maximum column width in layout units. Nil resolves to 1000000.
    public prop MaxWidth float64? {
        get -> maxWidth;
        init -> maxWidth = value
    }

    /// Gets or initializes whether the column grows to fit measured headers and realized cells when Width is nil.
    public prop AutoWidth bool {
        get -> autoWidth;
        init -> autoWidth = value
    }

    /// Gets or initializes representative sample content measured for AutoWidth instead of header or cell measurements.
    public prop AutoWidthSample Blob? {
        get -> autoWidthSample;
        init -> autoWidthSample = value
    }

    /// Gets or initializes whether the column can be resized when OnColumnWidthsChange is provided. Nil resolves to true.
    public prop Resizable bool? {
        get -> resizable;
        init -> resizable = value
    }

    /// Gets or initializes the text alignment for default header and cell content.
    public prop Alignment TextAlign {
        get -> alignment;
        init -> alignment = value
    }

    /// Gets or initializes whether activating the column header requests a sort change.
    public prop Sortable bool {
        get -> sortable;
        init -> sortable = value
    }

    /// Gets or initializes whether cells in this column can enter edit mode.
    public prop Editable bool {
        get -> editable;
        init -> editable = value
    }

    /// Gets or initializes whether editing uses a multiline text editor instead of a single-line entry.
    public prop Multiline bool {
        get -> multiline;
        init -> multiline = value
    }

    /// Gets or initializes how the cell editor is presented.
    public prop EditPresentation DataGridEditPresentation {
        get -> editPresentation;
        init -> editPresentation = value
    }

    /// Gets or initializes an optional custom cell editor factory.
    public prop Editor Func[TRow, DataGridEditContext, Blob]? {
        get -> editor;
        init -> editor = value
    }
}

/// Displays a virtualized, keyboard-navigable, editable data grid over typed rows.
public data struct DataGrid[TRow] {
    private var columns IReadOnlyList[DataGridColumn[TRow]]?
    private var rows IReadOnlyList[TRow]?
    private var rowKey Func[TRow, string]?
    private var rowLabel Func[TRow, string]?
    private var rowAt Func[int32, TRow]?
    private var rowCount int32
    private var rowIndex Func[string, int32]?
    private var rowVersion int64
    private var rowDisabled Func[TRow, bool]?
    private var rowIsGroup Func[TRow, bool]?
    private var fullWidthRow Func[TRow, Blob?]?

    private var sorts IReadOnlyList[DataGridSortColumn]?
    private var multiSort bool
    private var onSortChange Action[IReadOnlyList[DataGridSortColumn]]?

    private var columnWidths IReadOnlyDictionary[string, float64]?
    private var onColumnWidthsChange Action[IReadOnlyDictionary[string, float64]]?
    private var onColumnWidthsCommit Action[IReadOnlyDictionary[string, float64]]?
    private var fitColumnsToViewport bool
    private var virtualizeColumns bool
    private var pinnedColumns IReadOnlyList[string]?
    private var columnOrder IReadOnlyList[string]?
    private var onColumnOrderChange Action[IReadOnlyList[string]]?

    private var selectionMode SelectionMode?
    private var showSelectionColumn bool
    private var selectedId string?
    private var selectedIds IReadOnlyList[string]?
    private var allSelected bool
    private var onSelect Action[string]?
    private var onSelectionChange Action[IReadOnlyList[string]]?
    private var onSelectAll Action?
    private var onCopy Action?
    private var activeCell DataGridCellAddress?
    private var onActiveCellChange Action[DataGridCellAddress]?
    private var onRowClick Action[string]?
    private var onRowInvoke Action[string]?

    private var rowDetail Func[TRow, Blob?]?
    private var expandedIds IReadOnlyList[string]?
    private var onExpandedIdsChange Action[IReadOnlyList[string]]?
    private var expandedGroupIds IReadOnlyList[string]?
    private var onExpandedGroupIdsChange Action[IReadOnlyList[string]]?
    private var rowHeader Func[TRow, Blob]?

    private var canEdit Func[TRow, DataGridColumn[TRow], bool]?
    private var validateEdit Func[DataGridCellEdit, string?]?
    private var onCellCommit Action[DataGridCellEdit]?
    private var onEditCancel Action[DataGridCellAddress]?
    private var editTrigger DataGridEditTrigger
    private var showRowHover bool?

    private var key string?
    private var handle ElementHandle?
    private var viewportHandle ElementHandle?
    private var emptyContent Blob?
    private var footer Blob?
    private var density Density
    private var rowHeight float64?
    private var estimatedRowHeight float64?
    private var autoRowHeight bool
    private var maxRowHeight float64?
    private var rowHeightFor Func[TRow, float64]?
    private var headerHeight float64?
    private var filterHeight float64?
    private var scrollbarX Scrollbar?
    private var scrollbarY Scrollbar?
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var headerStyle Style?
    private var rowStyle Style?
    private var cellStyle Style?

    /// Initializes an empty data grid.
    public init() { }

    /// Initializes a data grid backed by a materialized list of rows.
    public init(columns IReadOnlyList[DataGridColumn[TRow]], rows IReadOnlyList[TRow], rowKey Func[TRow, string]) {
        this.columns = columns
        this.rows = rows
        this.rowKey = rowKey
    }

    /// Initializes a data grid backed by a lazy indexed row source.
    public init(
        columns IReadOnlyList[DataGridColumn[TRow]],
        rowCount int32,
        rowAt Func[int32, TRow],
        rowKey Func[TRow, string],
        rowIndex Func[string, int32]? = nil
    ) {
        this.columns = columns
        this.rowCount = rowCount
        this.rowAt = rowAt
        this.rowKey = rowKey
        this.rowIndex = rowIndex
    }

    /// Gets or initializes the column definitions.
    public prop Columns IReadOnlyList[DataGridColumn[TRow]]? {
        get -> columns;
        init -> columns = value
    }

    /// Gets or initializes the materialized rows in display order.
    public prop Rows IReadOnlyList[TRow]? {
        get -> rows;
        init -> rows = value
    }

    /// Gets or initializes the selector returning a stable, non-empty, unique row identifier.
    public prop RowKey Func[TRow, string]? {
        get -> rowKey;
        init -> rowKey = value
    }

    /// Gets or initializes an optional accessible row label selector. Nil falls back to RowKey.
    public prop RowLabel Func[TRow, string]? {
        get -> rowLabel;
        init -> rowLabel = value
    }

    /// Gets or initializes the lazy indexed row factory for virtualized large datasets.
    public prop RowAt Func[int32, TRow]? {
        get -> rowAt;
        init -> rowAt = value
    }

    /// Gets or initializes the non-negative row count used when RowAt is provided.
    public prop RowCount int32 {
        get -> rowCount;
        init -> rowCount = value
    }

    /// Gets or initializes an optional reverse index lookup from stable row identifier to index for RowAt sources.
    public prop RowIndex Func[string, int32]? {
        get -> rowIndex;
        init -> rowIndex = value
    }

    /// Gets or initializes a revision token bumped when external row data changes without replacing references.
    public prop RowVersion int64 {
        get -> rowVersion;
        init -> rowVersion = value
    }

    /// Gets or initializes a predicate identifying disabled rows.
    public prop RowDisabled Func[TRow, bool]? {
        get -> rowDisabled;
        init -> rowDisabled = value
    }

    /// Gets or initializes a predicate identifying group header rows excluded from selection.
    public prop RowIsGroup Func[TRow, bool]? {
        get -> rowIsGroup;
        init -> rowIsGroup = value
    }

    /// Gets or initializes an optional factory rendering full-width custom row content instead of column cells.
    public prop FullWidthRow Func[TRow, Blob?]? {
        get -> fullWidthRow;
        init -> fullWidthRow = value
    }

    /// Gets or initializes the controlled sort columns in precedence order.
    public prop Sorts IReadOnlyList[DataGridSortColumn]? {
        get -> sorts;
        init -> sorts = value
    }

    /// Gets or initializes whether Shift-clicking sortable headers appends to existing sorts.
    public prop MultiSort bool {
        get -> multiSort;
        init -> multiSort = value
    }

    /// Gets or initializes the callback invoked with the next sort order when a sortable header is activated.
    public prop OnSortChange Action[IReadOnlyList[DataGridSortColumn]]? {
        get -> onSortChange;
        init -> onSortChange = value
    }

    /// Gets or initializes controlled pixel column widths keyed by column identifier.
    public prop ColumnWidths IReadOnlyDictionary[string, float64]? {
        get -> columnWidths;
        init -> columnWidths = value
    }

    /// Gets or initializes the callback invoked with updated column widths during a column resize.
    public prop OnColumnWidthsChange Action[IReadOnlyDictionary[string, float64]]? {
        get -> onColumnWidthsChange;
        init -> onColumnWidthsChange = value
    }

    /// Gets or initializes the callback invoked with final column widths when a column resize commits.
    public prop OnColumnWidthsCommit Action[IReadOnlyDictionary[string, float64]]? {
        get -> onColumnWidthsCommit;
        init -> onColumnWidthsCommit = value
    }

    /// Gets or initializes whether columns distribute to fit the measured viewport width.
    public prop FitColumnsToViewport bool {
        get -> fitColumnsToViewport;
        init -> fitColumnsToViewport = value
    }

    /// Gets or initializes whether off-screen unpinned columns are omitted from row trees.
    public prop VirtualizeColumns bool {
        get -> virtualizeColumns;
        init -> virtualizeColumns = value
    }

    /// Gets or initializes column identifiers pinned to the leading edge during horizontal scroll.
    public prop PinnedColumns IReadOnlyList[string]? {
        get -> pinnedColumns;
        init -> pinnedColumns = value
    }

    /// Gets or initializes controlled column identifiers specifying display order.
    public prop ColumnOrder IReadOnlyList[string]? {
        get -> columnOrder;
        init -> columnOrder = value
    }

    /// Gets or initializes the callback invoked with the next column order after a drag or keyboard reorder.
    public prop OnColumnOrderChange Action[IReadOnlyList[string]]? {
        get -> onColumnOrderChange;
        init -> onColumnOrderChange = value
    }

    /// Gets or initializes the row selection mode. Nil infers Multiple, Single, or None from selection props.
    public prop SelectionMode SelectionMode? {
        get -> selectionMode;
        init -> selectionMode = value
    }

    /// Gets or initializes whether a leading selection checkbox column is rendered.
    public prop ShowSelectionColumn bool {
        get -> showSelectionColumn;
        init -> showSelectionColumn = value
    }

    /// Gets or initializes the controlled selected row identifier for single-selection usage.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }

    /// Gets or initializes the controlled selected row identifiers.
    public prop SelectedIds IReadOnlyList[string]? {
        get -> selectedIds;
        init -> selectedIds = value
    }

    /// Gets or initializes whether all eligible rows are selected without enumerating lazy row identifiers.
    public prop AllSelected bool {
        get -> allSelected;
        init -> allSelected = value
    }

    /// Gets or initializes the callback invoked with the primary selected row identifier.
    public prop OnSelect Action[string]? {
        get -> onSelect;
        init -> onSelect = value
    }

    /// Gets or initializes the callback invoked with the next set of selected row identifiers.
    public prop OnSelectionChange Action[IReadOnlyList[string]]? {
        get -> onSelectionChange;
        init -> onSelectionChange = value
    }

    /// Gets or initializes the callback invoked on Ctrl+A in multiple-selection mode for lazy sources.
    public prop OnSelectAll Action? {
        get -> onSelectAll;
        init -> onSelectAll = value
    }

    /// Gets or initializes the callback invoked on Ctrl+C or Ctrl+Insert.
    public prop OnCopy Action? {
        get -> onCopy;
        init -> onCopy = value
    }

    /// Gets or initializes the controlled active cell address for keyboard focus and navigation.
    public prop ActiveCell DataGridCellAddress? {
        get -> activeCell;
        init -> activeCell = value
    }

    /// Gets or initializes the callback invoked when keyboard or pointer navigation changes the active cell.
    public prop OnActiveCellChange Action[DataGridCellAddress]? {
        get -> onActiveCellChange;
        init -> onActiveCellChange = value
    }

    /// Gets or initializes the callback invoked when a row is clicked.
    public prop OnRowClick Action[string]? {
        get -> onRowClick;
        init -> onRowClick = value
    }

    /// Gets or initializes the callback invoked when a row is activated via double-click, Enter, or accessibility action.
    public prop OnRowInvoke Action[string]? {
        get -> onRowInvoke;
        init -> onRowInvoke = value
    }

    /// Gets or initializes an optional factory producing expandable row detail content.
    public prop RowDetail Func[TRow, Blob?]? {
        get -> rowDetail;
        init -> rowDetail = value
    }

    /// Gets or initializes the controlled identifiers of rows whose details are expanded.
    public prop ExpandedIds IReadOnlyList[string]? {
        get -> expandedIds;
        init -> expandedIds = value
    }

    /// Gets or initializes the callback invoked with the next list of expanded row identifiers.
    public prop OnExpandedIdsChange Action[IReadOnlyList[string]]? {
        get -> onExpandedIdsChange;
        init -> onExpandedIdsChange = value
    }

    /// Gets or initializes the controlled identifiers of expanded group rows.
    public prop ExpandedGroupIds IReadOnlyList[string]? {
        get -> expandedGroupIds;
        init -> expandedGroupIds = value
    }

    /// Gets or initializes the callback invoked with the next list of expanded group identifiers.
    public prop OnExpandedGroupIdsChange Action[IReadOnlyList[string]]? {
        get -> onExpandedGroupIdsChange;
        init -> onExpandedGroupIdsChange = value
    }

    /// Gets or initializes an optional factory rendering leading row-header content.
    public prop RowHeader Func[TRow, Blob]? {
        get -> rowHeader;
        init -> rowHeader = value
    }

    /// Gets or initializes an optional predicate overriding column Editable for individual cells.
    public prop CanEdit Func[TRow, DataGridColumn[TRow], bool]? {
        get -> canEdit;
        init -> canEdit = value
    }

    /// Gets or initializes a synchronous edit validator returning nil or empty to accept, or an error message to reject.
    public prop ValidateEdit Func[DataGridCellEdit, string?]? {
        get -> validateEdit;
        init -> validateEdit = value
    }

    /// Gets or initializes the callback invoked when a cell edit passes validation and commits.
    public prop OnCellCommit Action[DataGridCellEdit]? {
        get -> onCellCommit;
        init -> onCellCommit = value
    }

    /// Gets or initializes the callback invoked when an in-progress cell edit is cancelled.
    public prop OnEditCancel Action[DataGridCellAddress]? {
        get -> onEditCancel;
        init -> onEditCancel = value
    }

    /// Gets or initializes how pointer or keyboard interaction enters edit mode on editable cells.
    public prop EditTrigger DataGridEditTrigger {
        get -> editTrigger;
        init -> editTrigger = value
    }

    /// Gets or initializes whether hovered rows show a hover background tint. Nil defaults to true.
    public prop ShowRowHover bool? {
        get -> showRowHover;
        init -> showRowHover = value
    }

    /// Gets or initializes the reconciliation key for the mounted data grid cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }

    /// Gets or initializes an optional handle bound to the grid root element.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }

    /// Gets or initializes an optional handle bound to the scrollable body viewport.
    public prop ViewportHandle ElementHandle? {
        get -> viewportHandle;
        init -> viewportHandle = value
    }

    /// Gets or initializes custom content shown when there are no rows.
    public prop EmptyContent Blob? {
        get -> emptyContent;
        init -> emptyContent = value
    }

    /// Gets or initializes optional footer content rendered below the body viewport.
    public prop Footer Blob? {
        get -> footer;
        init -> footer = value
    }

    /// Gets or initializes the control density preset affecting row and header heights and padding.
    public prop Density Density {
        get -> density;
        init -> density = value
    }

    /// Gets or initializes an explicit row height in layout units. Nil derives height from Density.
    public prop RowHeight float64? {
        get -> rowHeight;
        init -> rowHeight = value
    }

    /// Gets or initializes the estimated height for unmeasured AutoRowHeight rows.
    public prop EstimatedRowHeight float64? {
        get -> estimatedRowHeight;
        init -> estimatedRowHeight = value
    }

    /// Gets or initializes whether rows measure to fit wrapped cell content.
    public prop AutoRowHeight bool {
        get -> autoRowHeight;
        init -> autoRowHeight = value
    }

    /// Gets or initializes an optional upper bound on measured row height when AutoRowHeight is enabled.
    public prop MaxRowHeight float64? {
        get -> maxRowHeight;
        init -> maxRowHeight = value
    }

    /// Gets or initializes an optional per-row height selector for materialized rows.
    public prop RowHeightFor Func[TRow, float64]? {
        get -> rowHeightFor;
        init -> rowHeightFor = value
    }

    /// Gets or initializes an explicit header row height in layout units. Nil derives height from Density.
    public prop HeaderHeight float64? {
        get -> headerHeight;
        init -> headerHeight = value
    }

    /// Gets or initializes an explicit filter row height in layout units. Nil derives height from Density.
    public prop FilterHeight float64? {
        get -> filterHeight;
        init -> filterHeight = value
    }

    /// Gets or initializes an optional horizontal scrollbar configuration for the body viewport.
    public prop ScrollbarX Scrollbar? {
        get -> scrollbarX;
        init -> scrollbarX = value
    }

    /// Gets or initializes an optional vertical scrollbar configuration for the body viewport.
    public prop ScrollbarY Scrollbar? {
        get -> scrollbarY;
        init -> scrollbarY = value
    }

    /// Gets or initializes whether the entire grid rejects user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }

    /// Gets or initializes the accessible name override for the grid.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }

    /// Gets or initializes additional theme class names merged onto the grid root.
    public prop Class string? {
        get -> className;
        init -> className = value
    }

    /// Gets or initializes an optional style override applied to the grid root.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Gets or initializes an optional style override applied to the header and filter rows.
    public prop HeaderStyle Style? {
        get -> headerStyle;
        init -> headerStyle = value
    }

    /// Gets or initializes an optional style override applied to each data row.
    public prop RowStyle Style? {
        get -> rowStyle;
        init -> rowStyle = value
    }

    /// Gets or initializes an optional style override applied to each body cell.
    public prop CellStyle Style? {
        get -> cellStyle;
        init -> cellStyle = value
    }

    /// Mounts a stateful data grid cell for these props.
    public func Build() Blob -> Cell.Mount[DataGrid[TRow], DataGridCell[TRow]](this, key)

    /// Implicitly converts a data grid into a renderable Goo blob.
    public func operator implicit(widget DataGrid[TRow]) Blob -> widget.Build()
}

internal partial class DataGridCell[TRow] : Cell[DataGrid[TRow]], IDisposable {
    private let defaultRootHandle ElementHandle = ElementHandle()
    private let defaultViewport ElementHandle = ElementHandle()
    private let horizontalViewport ElementHandle = ElementHandle()
    private var rootHandle ElementHandle
    private var viewport ElementHandle
    private var hostWindow Window?
    private var tokens WidgetTokens = WidgetStyles.Read()
    private var cellStyle Style?
    private var virtualRows VirtualRowsSource[TRow]?
    private let rowHandles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private let rowFocusHandles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](
        StringComparer.Ordinal
    )
    private let resizeHandles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](
        StringComparer.Ordinal
    )
    private var columns[]DataGridColumn[TRow] = []DataGridColumn[TRow]{}
    private var rows IReadOnlyList[TRow] = Array.Empty[TRow]()
    private var lastRowAt Func[int32, TRow]?
    private var lastRowCount int32
    private var lastRowVersion int64
    private var indices Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var selectionMode SelectionMode
    private var hasSelectionHandler bool
    private var selected HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private var expanded HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private var groupExpanded HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private var effectiveRowHeight float64 = 32.0
    private var effectiveHeaderHeight float64 = 32.0
    private var effectiveFilterHeight float64 = 32.0
    private var selectionColWidth float64
    private var expandColWidth float64
    private var rowHeaderWidth float64
    private var widths[]float64 = []float64{}
    private var autoWidths Dictionary[string, float64]?
    private var autoWidthLayout DataGridAutoWidthLayout?
    private var available float64
    private var tableWidth float64
    private var leading float64
    private var horizontalOffset float64
    private var firstColumn int32
    private var endColumn int32
    private var beforeColumns float64
    private var afterColumns float64
    private var activeId string?
    private var activeColumn int32

    private var rowPresentationVersion int64
    private var rowPresentationTokens WidgetTokens?
    private var rowPresentationColumns[]DataGridColumn[TRow] = []DataGridColumn[TRow]{}
    private var rowPresentationWidths[]float64 = []float64{}
    private var rowPresentationPinned int32
    private var rowPresentationOffset float64
    private var rowPresentationFirst int32
    private var rowPresentationEnd int32
    private var rowPresentationBefore float64
    private var rowPresentationAfter float64
    private var rowPresentationLeading float64
    private var rowPresentationSelectionMode SelectionMode
    private var rowPresentationShowSelection bool
    private var rowPresentationDisabled bool
    private var rowPresentationDensity Density
    private var rowPresentationRowHeight float64
    private var rowPresentationAutoRowHeight bool
    private var rowPresentationMaxRowHeight float64?
    private var rowPresentationRowHeightFor Func[TRow, float64]?
    private var rowPresentationRowDetail Func[TRow, Blob?]?
    private var rowPresentationRowHeader Func[TRow, Blob]?
    private var rowPresentationFullWidthRow Func[TRow, Blob?]?
    private var rowPresentationRowLabel Func[TRow, string]?
    private var rowPresentationRowDisabled Func[TRow, bool]?
    private var rowPresentationRowIsGroup Func[TRow, bool]?
    private var rowPresentationCanEdit Func[TRow, DataGridColumn[TRow], bool]?
    private var rowPresentationRowStyle Style?
    private var rowPresentationCellStyle Style?
    private var rowPresentationShowHover bool = true
    private var rowPresentationRowVersion int64

    private let buildRow((TRow) -> Blob)
    private let rowKeySelector((TRow) -> string)
    private let rowContext Func[TRow, VirtualRowContext]
    private var hoveredId string?
    private var pressedId string?
    private var anchorId string?
    private var hasFocus bool
    private var pointerFocus bool
    private var clickModifiers KeyModifiers
    private var clickFromInteractiveChild bool
    private var clickCount int32
    private var clickedColumn int32 = -1
    private var clickedWasActiveCell bool
    private var reorderColumn string?
    private var reorderTarget int32 = -1
    private var reorderPosition float64
    private var reorderScroll WindowTimer?
    private var pinnedCount int32
    private var resizeId string?
    private var origin float64
    private var originWidth float64
    private var lastWidth float64
    private var resizeWidths[]float64 = []float64{}
    private var lastWidths Dictionary[string, float64]?
    private var disposed bool
    private let stopGridKeys Func[KeyEvent, bool]

    public init() {
        rootHandle = defaultRootHandle
        viewport = defaultViewport
        stopGridKeys = StopGridKeys
        rowKeySelector = (row TRow) -> RowKeyOf(row)
        buildRow = (row TRow) -> BuildRow(Props, row)
        rowContext = RowContext
        rootHandle.MetricsChanged += Metrics
        viewport.MetricsChanged += HorizontalMetrics
        horizontalViewport.MetricsChanged += HeaderMetrics
    }

    public func Dispose() {
        if disposed {
            return
        }
        if editSession != nil {
            CancelEdit(false, false)
        }
        disposed = true
        reorderScroll?.Dispose()
        reorderScroll = nil
        resizeId = nil
        rootHandle.MetricsChanged -= Metrics
        viewport.MetricsChanged -= HorizontalMetrics
        horizontalViewport.MetricsChanged -= HeaderMetrics
    }

    protected override func Build() Blob {
        let props = Props
        tokens = WidgetStyles.Read()
        cellStyle = WidgetStyles.Layer(tokens.DataGridCellLayout(props.Density), props.CellStyle)
        hostWindow = Host

        let sourceChanged = !Object.Equals(lastRowAt, props.RowAt) ||
            lastRowVersion != props.RowVersion ||
            lastRowCount != props.RowCount
        lastRowAt = props.RowAt
        lastRowCount = props.RowCount
        lastRowVersion = props.RowVersion

        let nextRootHandle = props.Handle ?? defaultRootHandle
        if nextRootHandle != rootHandle {
            rootHandle.MetricsChanged -= Metrics
            rootHandle = nextRootHandle
            rootHandle.MetricsChanged += Metrics
        }
        let nextViewport = props.ViewportHandle ?? defaultViewport
        if nextViewport != viewport {
            viewport.MetricsChanged -= HorizontalMetrics
            viewport = nextViewport
            viewport.MetricsChanged += HorizontalMetrics
        }

        let controlHeight = tokens.ControlHeightFor(props.Density)
        effectiveRowHeight = props.RowHeight ?? controlHeight
        effectiveHeaderHeight = props.HeaderHeight ?? controlHeight
        effectiveFilterHeight = props.FilterHeight ?? controlHeight

        for height in[]float64{effectiveRowHeight, effectiveHeaderHeight, effectiveFilterHeight} {
            if !Double.IsFinite(height) || height <= 0.0 || height > 1000000.0 {
                throw ArgumentOutOfRangeException("Grid row/header/filter height")
            }
        }
        if let estimate = props.EstimatedRowHeight {
            if !Double.IsFinite(estimate) || estimate <= 0.0 || estimate > 1000000.0
            || (props.AutoRowHeight && estimate < effectiveRowHeight) {
                throw ArgumentOutOfRangeException("EstimatedRowHeight")
            }
        }
        if let maximum = props.MaxRowHeight {
            if !Double.IsFinite(maximum) || maximum < effectiveRowHeight || maximum > 1000000.0 {
                throw ArgumentOutOfRangeException("MaxRowHeight")
            }
        }
        if props.AutoRowHeight && props.VirtualizeColumns {
            throw ArgumentException("Column virtualization requires stable row heights")
        }
        if props.AutoRowHeight && props.RowHeightFor != nil {
            throw ArgumentException("AutoRowHeight and RowHeightFor are mutually exclusive")
        }
        if props.RowAt != nil && props.RowCount < 0 {
            throw ArgumentOutOfRangeException("RowCount")
        }

        selectionMode = ResolveSelectionMode(props)
        hasSelectionHandler = props.OnSelectionChange != nil || props.OnSelect != nil

        let inputColumns = props.Columns
        let rawColumns = if let list = inputColumns {
            let copy = [list.Count]DataGridColumn[TRow]
            for i in 0 ... list.Count {
                copy[i] = list[i]
            }
            copy
        } else {
            []DataGridColumn[TRow]{}
        }
        columns = rawColumns

        let columnIds = HashSet[string](StringComparer.Ordinal)
        for column in columns {
            if String.IsNullOrEmpty(column.Id) || !columnIds.Add(column.Id) {
                throw ArgumentException("Grid column IDs must be nonempty and unique")
            }
            let minimum = column.MinWidth ?? 60.0
            let maximum = column.MaxWidth ?? 1000000.0
            let weight = column.Flex ?? 1.0
            if !Double.IsFinite(minimum) || minimum < 0.0 || !Double.IsFinite(maximum) || maximum < minimum
            || maximum > 1000000.0 || !Double.IsFinite(weight) || weight <= 0.0 {
                throw ArgumentOutOfRangeException("Grid column bounds/flex")
            }
            if let width = column.Width {
                ValidateWidth(width)
            }
            if !Enum.IsDefined(column.EditPresentation) {
                throw ArgumentOutOfRangeException("EditPresentation")
            }
        }

        if props.ColumnOrder != nil || props.PinnedColumns != nil {
            let ordered = List[DataGridColumn[TRow]](columns.Length)
            let used = HashSet[string](StringComparer.Ordinal)
            let pinned = HashSet[string](StringComparer.Ordinal)
            if let pinnedList = props.PinnedColumns {
                for id in pinnedList {
                    if !columnIds.Contains(id) || !pinned.Add(id) {
                        throw ArgumentException("Invalid pinned column ID")
                    }
                }
            }
            if let orderList = props.ColumnOrder {
                for id in orderList {
                    if pinned.Contains(id) && used.Add(id) {
                        ordered.Add(columns[ColumnIndex(id)])
                    }
                }
            }
            if let pinnedList = props.PinnedColumns {
                for id in pinnedList {
                    if used.Add(id) {
                        ordered.Add(columns[ColumnIndex(id)])
                    }
                }
            }
            pinnedCount = ordered.Count
            if let orderList = props.ColumnOrder {
                for id in orderList {
                    if !columnIds.Contains(id) {
                        throw ArgumentException("Invalid column order ID")
                    }
                    if used.Add(id) {
                        ordered.Add(columns[ColumnIndex(id)])
                    }
                }
            }
            for column in columns {
                if used.Add(column.Id) {
                    ordered.Add(column)
                }
            }
            columns = ordered.ToArray()
        } else {
            pinnedCount = 0
        }

        if props.Disabled || pinnedCount == 0 {
            pressedId = nil
        }
        if let overrides = props.ColumnWidths {
            for pair in overrides {
                ValidateWidth(pair.Value)
            }
        }

        let nextRows = props.Rows ?? (props.RowAt != nil ? rows : Array.Empty[TRow]())
        let rowsChanged = !Object.ReferenceEquals(rows, nextRows)
        if props.RowAt != nil {
            if props.RowCount > 0 && props.RowKey == nil {
                throw ArgumentNullException("RowKey")
            }
            if sourceChanged {
                indices.Clear()
                PruneRows()
            }
        } else if rowsChanged || sourceChanged {
            if nextRows.Count > 0 && props.RowKey == nil {
                throw ArgumentNullException("RowKey")
            }
            let nextIndices = Dictionary[string, int32](nextRows.Count, StringComparer.Ordinal)
            for index in 0 ... nextRows.Count {
                let row = nextRows[index]
                let id = RowKeyOf(row)
                if !nextIndices.TryAdd(id, index) {
                    throw ArgumentException("Grid row IDs must be nonempty and unique")
                }
            }
            rows = nextRows
            indices = nextIndices
            PruneRows()
        }

        let nextSelected = HashSet[string](StringComparer.Ordinal)
        if let ids = props.SelectedIds {
            for id in ids {
                if !String.IsNullOrEmpty(id) {
                    nextSelected.Add(id)
                }
            }
        } else if let sid = props.SelectedId {
            if !String.IsNullOrEmpty(sid) {
                nextSelected.Add(sid)
            }
        }
        let selectionChanged = !selected.SetEquals(nextSelected)
        selected = nextSelected
        if selectionMode == SelectionMode.Single && selected.Count > 1 {
            throw ArgumentException("Single selection accepts at most one selected ID")
        }

        expanded = HashSet[string](StringComparer.Ordinal)
        if let expIds = props.ExpandedIds {
            for id in expIds {
                if !String.IsNullOrEmpty(id) {
                    expanded.Add(id)
                }
            }
        }
        groupExpanded = HashSet[string](StringComparer.Ordinal)
        if let grpIds = props.ExpandedGroupIds {
            for id in grpIds {
                if !String.IsNullOrEmpty(id) {
                    groupExpanded.Add(id)
                }
            }
        }

        var controlledActiveChanged = false
        if let controlled = props.ActiveCell {
            if !String.IsNullOrEmpty(controlled.RowId)
            && controlled.RowId != activeId
            && NavigationIndex(controlled.RowId) >= 0 {
                activeId = controlled.RowId
                controlledActiveChanged = true
            }
            if !String.IsNullOrEmpty(controlled.ColumnId) {
                let colIndex = ColumnIndex(controlled.ColumnId)
                if colIndex >= 0 {
                    activeColumn = colIndex
                }
            }
        }
        activeColumn = Math.Clamp(activeColumn, 0, Math.Max(0, columns.Length - 1))

        SynchronizeEdit(true)
        Prune(resizeHandles, columnIds)
        let activeResizeIndex = ColumnIndex(resizeId)
        if props.Disabled || !CanResize(activeResizeIndex) || !(columns[activeResizeIndex].Resizable ?? true) {
            resizeId = nil
        }

        if props.ActiveCell == nil && selectionChanged && selectionMode == SelectionMode.Single && selected.Count == 1 {
            for id in selected {
                if Index(id) >= 0 {
                    activeId = id
                    break
                }
            }
            Reveal()
        }
        if NavigationIndex(activeId) < 0 {
            activeId = nil
            for id in selected {
                if Index(id) >= 0 {
                    activeId = id
                    break
                }
            }
            activeId ??= FirstRow(false)
        }
        if Index(anchorId) < 0 {
            anchorId = activeId
        }
        if controlledActiveChanged && hasFocus && !pointerFocus {
            Reveal()
        }

        selectionColWidth = props.ShowSelectionColumn && selectionMode != SelectionMode.None ? controlHeight : 0.0
        expandColWidth = props.RowDetail != nil ? controlHeight : 0.0
        rowHeaderWidth = props.RowHeader != nil ? controlHeight : 0.0
        leading = rowHeaderWidth + selectionColWidth + expandColWidth

        available = rootHandle.ContentBox.Width
        var verticalGutter = 0.0
        if let scrollbar = props.ScrollbarY {
            if scrollbar.ReserveSpace && scrollbar.Visibility != ScrollbarVisibility.Hidden {
                verticalGutter = scrollbar.Thickness + scrollbar.Inset
            }
        }

        ResolveWidths(verticalGutter)
        ResolveVisibleColumns()
        UpdateRowPresentation(props)

        virtualRows = nil
        var body Element
        if EffectiveRowCount == 0 {
            let emptyView = props.EmptyContent ??
                Text{Content: "No rows", DefaultStyle: tokens.MutedTextDefault, Class: "muted",}
            let emptyBody = Container{
                OverflowY: Overflow.Scroll,
                Container{
                    Width: Math.Max(tableWidth, Math.Max(0.0, available - verticalGutter)),
                    FlexGrow: 1.0,
                    MinHeight: 0.0,
                    Container{
                        Width: Math.Max(0.0, available - verticalGutter),
                        FlexGrow: 1.0,
                        Transform: Transform.Translation(Length.Px(horizontalOffset), Length.Px(0.0)),
                        AlignItems: AlignItems.Center,
                        JustifyContent: JustifyContent.Center,
                        emptyView,
                    },
                },
            }
            if let sx = props.ScrollbarX {
                emptyBody.ScrollbarX = sx
            }
            if let sy = props.ScrollbarY {
                emptyBody.ScrollbarY = sy
            }
            body = emptyBody
        } else {
            let source = VirtualRowsSource[TRow](
                rows,
                VirtualHelpers.PositiveExtent(props.EstimatedRowHeight ?? effectiveRowHeight, "EstimatedRowHeight"),
                rowKeySelector,
                buildRow,
                props.RowHeightFor
            )
            source.Context = rowContext
            if props.RowAt != nil {
                source.Get = (index int32) -> RowAt(index)
            }
            source.Index = (id string) -> RawIndex(id)
            if let session = editSession {
                source.RetainedKey = session.Cell.RowId
            }
            source.Count = EffectiveRowCount
            source.AutoHeight = props.AutoRowHeight
            source.Version = props.RowVersion
            source.StableItems = true
            source.Identity = props.RowAt
            source.ContentWidth = tableWidth
            virtualRows = source
            let virtualBody = Virtual{
                Source: source,
                OverflowY: Overflow.Scroll,
                Accessibility: Accessibility{Role: AccessibilityRole.None},
            }
            if let sx = props.ScrollbarX {
                virtualBody.ScrollbarX = sx
            }
            if let sy = props.ScrollbarY {
                virtualBody.ScrollbarY = sy
            }
            body = virtualBody
        }
        body.Key = "body"
        body.Handle = viewport
        body.OverflowX = Overflow.Scroll
        body.Width = Length.Percent(100.0)
        body.FlexGrow = 1.0
        body.FlexBasis = 0.0
        body.MinWidth = 0.0
        body.MinHeight = 0.0

        let canvas = Container{Width: tableWidth + verticalGutter, FlexShrink: 0.0}
        canvas.Add(BuildHeader(props, false))
        var hasFilters = false
        for column in columns {
            if column.Filter != nil {
                hasFilters = true
                break
            }
        }
        if hasFilters {
            canvas.Add(BuildHeader(props, true))
        }

        let headers = Container{
            Handle: horizontalViewport,
            Width: Length.Percent(100.0),
            FlexShrink: 0.0,
            MinWidth: 0.0,
            OverflowX: Overflow.Scroll,
            OverflowY: Overflow.Hidden,
            ScrollbarX: Scrollbar.Hidden,
            OnFocus: 
                (e FocusEvent) -> {
                    e.StopPropagation()
                    SkipRebuild()
                }
            ,
            OnBlur: 
                (e FocusEvent) -> {
                    e.StopPropagation()
                    SkipRebuild()
                }
            ,
            canvas,
        }

        let root = Container{
            Handle: rootHandle,
            DefaultStyle: tokens.DataGridRootDefault,
            Class: WidgetStyles.MergeClass("panel", props.Class),
            Style: props.Style,
            FlexDirection: FlexDirection.Column,
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            TabStop: editSession == nil,
        }
        root.Add(headers)
        root.Add(body)

        if let session = editSession {
            if session.Presentation == DataGridEditPresentation.Popover {
                root.Add(BuildEditPopover(session))
            } else if session.Error != nil {
                root.Add(EditError(session))
            }
        }
        if let footer = props.Footer {
            root.Add(
                Container{
                    Key: "footer",
                    FlexShrink: 0.0,
                    Padding: Edges(tokens.Spacing * 2.0, tokens.ControlPadding),
                    BorderWidth: Edges(tokens.BorderWidth, 0.0, 0.0, 0.0),
                    BorderColor: tokens.Border,
                    Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: "Grid summary"},
                    footer,
                }
            )
        }

        root.OnKeyDown = (e KeyEvent) -> {
            pointerFocus = false
            return KeyDown(e)
        }
        root.OnPointerDown = 
            (_ PointerEvent) -> {
                pointerFocus = true
                SkipRebuild()
            }
        
        if props.OnCellCommit != nil {
            root.Ime = TextIme(
                (text string) -> {
                    if editSession == nil && activeId != nil && text.Length > 0 && !Char.IsControl(text[0]) {
                        if !BeginEdit(activeId!!, activeColumn, text) {
                            SkipRebuild()
                        }
                    } else {
                        SkipRebuild()
                    }
                }
            )
        }
        root.OnFocus = 
            (_ FocusEvent) -> {
                hasFocus = true
                if !pointerFocus {
                    Reveal()
                }
                SkipRebuild()
            }
        
        root.OnBlur = 
            (_ FocusEvent) -> {
                hasFocus = false
                pointerFocus = false
                SkipRebuild()
            }
        

        var activeDescendant ElementHandle? = nil
        if editSession == nil {
            if let currentId = activeId {
                let navIdx = NavigationIndex(currentId)
                if columns.Length == 0 || navIdx < 0 || RowIsGroup(RowAt(navIdx)) {
                    activeDescendant = HandleFor(rowHandles, currentId)
                } else {
                    activeDescendant = CellHandle(currentId, columns[activeColumn].Id)
                }
            }
        }
        root.FocusTarget = editSession == nil && activeId != nil ? HandleFor(rowFocusHandles, activeId!!) : nil
        root.Accessibility = Accessibility{
            Role: AccessibilityRole.Grid,
            Name: props.AccessibilityName ?? "Data grid",
            Description: "${EffectiveRowCount} rows, ${columns.Length} columns",
            RowCount: EffectiveRowCount,
            ColumnCount: columns.Length + (leading > 0.0 ? 1 : 0),
            MultiSelectable: selectionMode == SelectionMode.Multiple,
            Relationships: AccessibilityRelationships{ActiveDescendant: activeDescendant},
        }
        return root
    }

    shared {
        private func ValidateWidth(width float64) {
            if !Double.IsFinite(width) || width < 0.0 || width > 1000000.0 {
                throw ArgumentOutOfRangeException("Grid column width")
            }
        }

        private func ResolveSelectionMode(props DataGrid[TRow]) SelectionMode {
            if let mode = props.SelectionMode {
                if !Enum.IsDefined(mode) {
                    throw ArgumentOutOfRangeException("SelectionMode")
                }
                return mode
            }
            if props.SelectedIds != nil || props.OnSelectionChange != nil || props.ShowSelectionColumn {
                return SelectionMode.Multiple
            }
            if props.SelectedId != nil || props.OnSelect != nil {
                return SelectionMode.Single
            }
            return SelectionMode.None
        }
    }
}
