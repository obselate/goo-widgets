package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Selects how a DataGrid cell editor is presented.
public enum DataGridEditPresentation {
    /// Presents the editor inline inside the cell bounds.
    Inline;
    /// Presents the editor inside a nonmodal popover anchored to the cell.
    Popover
}

/// Describes one committed or validated cell edit.
public data struct DataGridCellEdit {
    private var cell DataGridCellAddress
    private var rowIndex int32
    private var originalValue string = ""
    private var value string = ""

    /// Initializes an empty cell edit payload.
    public init() { }

    /// Initializes a cell edit payload with cell address, row index, original value, and edited value.
    public init(cell DataGridCellAddress, rowIndex int32, originalValue string, value string) {
        this.cell = cell
        this.rowIndex = rowIndex
        this.originalValue = originalValue ?? ""
        this.value = value ?? ""
    }

    /// Gets or initializes the stable row and column address of the edited cell.
    public prop Cell DataGridCellAddress {
        get -> cell;
        init -> cell = value
    }

    /// Gets or initializes the current zero-based row index of the edited cell.
    public prop RowIndex int32 {
        get -> rowIndex;
        init -> rowIndex = value
    }

    /// Gets or initializes the raw cell value captured when editing started.
    public prop OriginalValue string {
        get -> originalValue;
        init -> originalValue = value ?? ""
    }

    /// Gets or initializes the edited value being validated or committed.
    public prop Value string {
        get -> value;
        init -> this.value = value ?? ""
    }
}

/// Supplies draft state, validation errors, and lifecycle callbacks to a custom DataGrid cell editor.
public data struct DataGridEditContext {
    private var cell DataGridCellAddress
    private var originalValue string = ""
    private var draft string = ""
    private var errorMessage string?
    private var editorHandle ElementHandle?
    private var onDraftChange Callback[string]
    private var onCommit Callback
    private var onCancel Callback

    /// Initializes an empty edit context.
    public init() { }

    /// Initializes an edit context for one active cell editing session.
    public init(
        cell DataGridCellAddress,
        originalValue string,
        draft string,
        errorMessage string?,
        editorHandle ElementHandle?,
        onDraftChange Callback[string],
        onCommit Callback,
        onCancel Callback
    ) {
        this.cell = cell
        this.originalValue = originalValue ?? ""
        this.draft = draft ?? ""
        this.errorMessage = errorMessage
        this.editorHandle = editorHandle
        this.onDraftChange = onDraftChange
        this.onCommit = onCommit
        this.onCancel = onCancel
    }

    /// Gets or initializes the stable row and column address of the edited cell.
    public prop Cell DataGridCellAddress {
        get -> cell;
        init -> cell = value
    }

    /// Gets or initializes the raw cell value captured when editing began.
    public prop OriginalValue string {
        get -> originalValue;
        init -> originalValue = value ?? ""
    }

    /// Gets or initializes the current uncommitted draft text.
    public prop Draft string {
        get -> draft;
        init -> draft = value ?? ""
    }

    /// Gets or initializes the current validation error message, or nil when valid.
    public prop ErrorMessage string? {
        get -> errorMessage;
        init -> errorMessage = value
    }

    /// Gets or initializes the handle bound to the editor element for focus and accessibility attachment.
    public prop EditorHandle ElementHandle? {
        get -> editorHandle;
        init -> editorHandle = value
    }

    /// Gets or initializes the callback updating the uncommitted draft text.
    public prop OnDraftChange Callback[string] {
        get -> onDraftChange;
        init -> onDraftChange = value
    }

    /// Gets or initializes the callback validating and committing the active edit session.
    public prop OnCommit Callback {
        get -> onCommit;
        init -> onCommit = value
    }

    /// Gets or initializes the callback cancelling the active edit session and discarding the draft.
    public prop OnCancel Callback {
        get -> onCancel;
        init -> onCancel = value
    }
}

internal class DataGridEditSession {
    internal var Cell DataGridCellAddress
    internal var RowIndex int32
    internal var OriginalValue string = ""
    internal var Draft string = ""
    internal var Error string?
    internal let Editor ElementHandle = ElementHandle()
    internal let Anchor ElementHandle = ElementHandle()
    internal let ErrorHandle ElementHandle = ElementHandle()
    internal var FocusPending bool = true
    internal var Focused bool
    internal var Presentation DataGridEditPresentation
    internal var Multiline bool
    internal var RowHeight float64
    internal var Revision int64
    internal var Identity int64
    internal var Controller TextEditorController?
    internal var OnUnmount Action?
}

internal partial class DataGridCell[TRow] {
    private var editSession DataGridEditSession?
    private var editRevision int64
    private var editTransition bool
    private let cellHandles Dictionary[string, Dictionary[string, ElementHandle]] = Dictionary[
        string,
        Dictionary[string, ElementHandle]
    ](StringComparer.Ordinal)

    private func CellHandle(rowId string, columnId string) ElementHandle {
        if !cellHandles.TryGetValue(rowId, out var handles) {
            handles = Dictionary[string, ElementHandle](StringComparer.Ordinal)
            cellHandles.Add(rowId, handles)
        }
        return HandleFor(handles, columnId)
    }

    private func CellValue(row TRow, column DataGridColumn[TRow]) string -> column.Value?.Invoke(row) ?? ""

    private func CanEditCell(row TRow, column DataGridColumn[TRow], checkFullWidth bool = true) bool ->
    !Props.Disabled
    && !RowIsDisabled(row)
    && !RowIsGroup(row)
    && !Props.OnCellCommit.IsEmpty
    && (!checkFullWidth || Props.FullWidthRow?.Invoke(row) == nil)
    && (Props.CanEdit?.Invoke(row, column) ?? column.Editable)

    private func EditLocation(session DataGridEditSession, out row TRow, out column DataGridColumn[TRow]) bool {
        row = default(TRow)
        column = default(DataGridColumn[TRow])
        let index = if Props.RowAt != nil {
            if let lookup = Props.RowIndex {
                lookup(session.Cell.RowId)
            } else {
                RawIndex(session.Cell.RowId)
            }
        } else {
            RawIndex(session.Cell.RowId)
        }
        let columnIndex = ColumnIndex(session.Cell.ColumnId)
        if index < 0 || index >= EffectiveRowCount || columnIndex < 0 {
            return false
        }
        row = Props.RowAt == nil ? rows[index] : Props.RowAt!!(index)
        let id = RowKeyOf(row)
        if id != session.Cell.RowId {
            return false
        }
        indices[id] = index
        column = columns[columnIndex]
        session.RowIndex = index
        return true
    }

    private func SynchronizeEdit(rebuilding bool = false) {
        guard let session = editSession else {
            return
        }
        if editTransition {
            return
        }
        if !EditLocation(session, out var row, out var column)
        || CellValue(row, column) != session.OriginalValue
        || !CanEditCell(row, column) {
            CancelEdit(session.Focused, !rebuilding)
        }
    }

    private func BeginEdit(rowId string, columnIndex int32, appended string = "") bool {
        if editSession != nil || editTransition || columnIndex < 0 || columnIndex >= columns.Length {
            return false
        }
        let index = if Props.RowAt != nil {
            if let lookup = Props.RowIndex {
                lookup(rowId)
            } else {
                RawIndex(rowId)
            }
        } else {
            RawIndex(rowId)
        }
        if index < 0 || index >= EffectiveRowCount {
            return false
        }
        let row = Props.RowAt == nil ? rows[index] : Props.RowAt!!(index)
        if RowKeyOf(row) != rowId {
            return false
        }
        indices[rowId] = index
        let column = columns[columnIndex]
        if !CanEditCell(row, column) {
            return false
        }
        let original = CellValue(row, column)
        editRevision++
        let session = DataGridEditSession()
        session.Cell = DataGridCellAddress(rowId, column.Id)
        session.RowIndex = index
        session.OriginalValue = original
        session.Draft = original + appended
        session.Presentation = column.EditPresentation
        session.Multiline = column.Multiline
        session.Revision = editRevision
        session.Identity = editRevision
        session.RowHeight = if let heightFor = Props.RowHeightFor {
            float64(VirtualHelpers.PositiveExtent(heightFor(row), "RowHeightFor"))
        } else {
            effectiveRowHeight
        }
        if cellHandles.TryGetValue(rowId, out var handles) {
            for handle in handles.Values {
                if handle.IsMounted {
                    session.RowHeight = Math.Max(session.RowHeight, handle.BorderBox.Height)
                }
            }
        }
        session.Editor.MetricsChanged += (metrics ElementMetrics) -> {
            if !metrics.IsMounted {
                if session != editSession {
                    session.Controller?.Dispose()
                    session.Controller = nil
                }
                let complete = session.OnUnmount
                session.OnUnmount = nil
                complete?.Invoke()
            }
            if session == editSession && session.FocusPending && metrics.IsMounted {
                let _ = session.Editor.Focus()
            }
        }
        editSession = session
        let activeChanged = activeId != rowId
        activeId = rowId
        SetActiveColumn(columnIndex, false)
        if activeChanged {
            NotifyActiveCell()
        }
        Reveal()
        Rebuild()
        return true
    }

    private func CancelEdit(restore bool = true, rebuild bool = true) {
        guard let session = editSession else {
            return
        }
        if editTransition {
            return
        }
        editTransition = true
        try {
            CloseEdit(session, rebuild)
            Props.OnEditCancel.Invoke(session.Cell)
        } finally {
            editTransition = false
        }
        if restore {
            ReturnEditFocus(session, false, true)
        }
    }

    private func CommitEdit(restore bool = true, traversal int32 = 0) bool {
        guard let session = editSession else {
            return false
        }
        if editTransition {
            return false
        }
        SynchronizeEdit()
        if editSession != session {
            return false
        }
        editTransition = true
        let edit = DataGridCellEdit(session.Cell, session.RowIndex, session.OriginalValue, session.Draft)
        try {
            if let validate = Props.ValidateEdit {
                if let errorText = validate(edit) {
                    if errorText.Length > 0 {
                        session.Error = errorText
                        editRevision++
                        session.Revision = editRevision
                        Rebuild()
                        if let win = hostWindow {
                            let _ = win.Post(
                                () -> {
                                    if editSession == session && win.IsFocused {
                                        let _ = session.Editor.Focus()
                                    }
                                }
                            )
                        }
                        return false
                    }
                }
            }
            CloseEdit(session)
            Props.OnCellCommit.Invoke(edit)
        } finally {
            editTransition = false
        }
        if traversal != 0 && MoveEdit(session.Cell, traversal) {
            return true
        }
        if restore || traversal != 0 {
            ReturnEditFocus(session, traversal != 0, traversal >= 0)
        }
        return true
    }

    private func CloseEdit(session DataGridEditSession, rebuild bool = true) {
        editSession = nil
        if !session.Editor.IsMounted {
            session.Controller?.Dispose()
            session.Controller = nil
        }
        if rebuild {
            Rebuild()
        }
    }

    private func ReturnEditFocus(session DataGridEditSession, traverse bool, forward bool) {
        session.OnUnmount = () -> {
            if let win = hostWindow {
                let _ = win.Post(
                    () -> {
                        if disposed || editSession != nil {
                            return
                        }
                        Reveal()
                        if rootHandle.Focus() && traverse {
                            let _ = win.Focus.Move(forward)
                        }
                    }
                )
            }
        }
        if !session.Editor.IsMounted {
            let complete = session.OnUnmount
            session.OnUnmount = nil
            complete?.Invoke()
        }
    }

    private func MoveEdit(cell DataGridCellAddress, direction int32) bool {
        var rowIndex = if Props.RowAt != nil {
            if let lookup = Props.RowIndex {
                lookup(cell.RowId)
            } else {
                RawIndex(cell.RowId)
            }
        } else {
            RawIndex(cell.RowId)
        }
        var columnIndex = ColumnIndex(cell.ColumnId) + direction
        while rowIndex >= 0 && rowIndex < EffectiveRowCount {
            if columnIndex < 0 {
                rowIndex--
                columnIndex = columns.Length - 1
            }
            if columnIndex >= columns.Length {
                rowIndex++
                columnIndex = 0
            }
            if rowIndex < 0 || rowIndex >= EffectiveRowCount || columns.Length == 0 {
                return false
            }
            let row = RowAt(rowIndex)
            if CanEditCell(row, columns[columnIndex]) && BeginEdit(RowKeyOf(row), columnIndex) {
                return true
            }
            columnIndex += direction
        }
        return false
    }

    private func IsBeginEditKey(e KeyEvent) bool {
        if e.Modifiers != KeyModifiers.None {
            return false
        }
        if e.Key == Key.F2 || e.Key == Key.Enter || e.Key == Key.KeypadEnter {
            return true
        }
        return e.Key == Key.Space && selectionMode != SelectionMode.Multiple
    }

    private func EditKeyDown(e KeyEvent) bool {
        e.StopPropagation()
        if e.IsComposing || (hostWindow?.Focus.Editor?.CompositionStart ?? -1) >= 0 {
            return false
        }
        guard let session = editSession else {
            return false
        }
        let isEnter = e.Key == Key.Enter || e.Key == Key.KeypadEnter
        let isSingleLineCommit = !session.Multiline && isEnter && e.Modifiers == KeyModifiers.None
        let isMultiLineCommit = session.Multiline && isEnter && (e.Modifiers.HasPrimary || e.Modifiers.HasCtrl)
        if e.Key == Key.Escape || e.Key == Key.Tab || isSingleLineCommit || isMultiLineCommit {
            e.PreventDefault()
            if e.Repeat {
                return true
            }
            if e.Key == Key.Escape {
                CancelEdit()
            } else if e.Key == Key.Tab {
                if e.Modifiers.HasCtrl {
                    if CommitEdit(false) {
                        ReturnEditFocus(session, true, !e.Modifiers.HasShift)
                    }
                } else {
                    let _ = CommitEdit(false, e.Modifiers.HasShift ? -1 : 1)
                }
            } else {
                let _ = CommitEdit()
            }
            return true
        }
        return false
    }

    private func EditBlur(session DataGridEditSession) {
        session.Focused = false
        if let win = hostWindow {
            let _ = win.Post(
                () -> {
                    if editSession == session && !session.Focused && !editTransition {
                        let _ = CommitEdit(false)
                    }
                }
            )
        }
    }

    private func HandleEditorFocus(session DataGridEditSession) {
        if session.FocusPending {
            session.FocusPending = false
            if let win = hostWindow {
                let _ = win.Focus.SetSelection(session.Draft.Length, session.Draft.Length)
            }
        }
    }

    private func BuildEditor(session DataGridEditSession, row TRow, column DataGridColumn[TRow], height float64) Blob {
        let name = "Edit " + (column.Header ?? column.Id)
        let invalid = session.Error != nil
        let onDraftChange = Callback[string](
            (nextValue string) -> {
                if editSession == session && !editTransition {
                    session.Draft = nextValue ?? ""
                    session.Error = nil
                    editRevision++
                    session.Revision = editRevision
                }
            }
        )
        var editor Blob
        if let customEditor = column.Editor {
            let context = DataGridEditContext(
                session.Cell,
                session.OriginalValue,
                session.Draft,
                session.Error,
                session.Editor,
                onDraftChange,
                Callback(
                    () -> {
                        if editSession == session {
                            let _ = CommitEdit()
                        }
                    }
                ),
                Callback(
                    () -> {
                        if editSession == session {
                            CancelEdit()
                        }
                    }
                )
            )
            editor = customEditor(row, context)
        } else if session.Multiline {
            let controller = session.Controller ?? TextEditorController(TextDocument(session.Draft))
            session.Controller = controller
            let textEditor = TextEditor{
                Key: "cell-editor",
                Handle: session.Editor,
                Controller: controller,
                DefaultStyle: tokens.TextAreaEditorDefault(invalid),
                Width: Length.Percent(100.0),
                Height: height,
                MinWidth: 0.0,
                MinHeight: 0.0,
                AcceptsTab: false,
                TextWrap: TextWrap.Wrap,
                OverflowX: Overflow.Hidden,
                OverflowY: Overflow.Scroll,
                OnChange: Callback[TextDocumentChange](
                    (_ TextDocumentChange) -> {
                        if editSession == session && !editTransition {
                            if let controller = session.Controller {
                                session.Draft = controller.Document.GetText()
                            }
                            if session.Error != nil {
                                session.Error = nil
                                editRevision++
                                session.Revision = editRevision
                            } else {
                                SkipRebuild()
                            }
                        } else {
                            SkipRebuild()
                        }
                    }
                ),
                OnKeyDown: (e KeyEvent) -> EditKeyDown(e),
                OnFocus: Callback[FocusEvent]((_ FocusEvent) -> HandleEditorFocus(session)),
                Accessibility: Accessibility{
                    Role: AccessibilityRole.TextEditor,
                    Name: name,
                    Invalid: invalid,
                    Multiline: true,
                },
            }
            if invalid {
                textEditor.BasedOn = tokens.InvalidFieldOverride
            }
            if session.Presentation == DataGridEditPresentation.Inline {
                textEditor.Padding = Edges(0.0, tokens.ControlPadding)
            }
            editor = textEditor
        } else {
            let textEntry = TextEntry{
                Key: "cell-editor",
                Handle: session.Editor,
                Value: session.Draft,
                DefaultStyle: tokens.TextEntryDefault(invalid),
                Width: Length.Percent(100.0),
                Height: height,
                MinWidth: 0.0,
                OnChange: onDraftChange,
                OnKeyDown: (e KeyEvent) -> EditKeyDown(e),
                OnFocus: Callback[FocusEvent]((_ FocusEvent) -> HandleEditorFocus(session)),
                Accessibility: Accessibility{
                    Role: AccessibilityRole.TextInput,
                    Name: name,
                    Invalid: invalid,
                    Multiline: false,
                },
            }
            if invalid {
                textEntry.BasedOn = tokens.InvalidFieldOverride
            }
            editor = textEntry
        }

        let relations = AccessibilityRelationships{
            DescribedBy: invalid ? []ElementHandle{session.ErrorHandle} : []ElementHandle{},
            ErrorMessage: invalid ? []ElementHandle{session.ErrorHandle} : []ElementHandle{},
        }
        let attached = Accessibility.Attach(editor, session.Editor, relations, nil, invalid)
        return Container{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            MinHeight: 0.0,
            OnKeyDown: (e KeyEvent) -> EditKeyDown(e),
            OnFocus: Callback[FocusEvent](
                (e FocusEvent) -> {
                    session.Focused = true
                    e.StopPropagation()
                }
            ),
            OnBlur: Callback[FocusEvent](
                (e FocusEvent) -> {
                    EditBlur(session)
                    e.StopPropagation()
                }
            ),
            attached,
        }
    }

    private func EditError(session DataGridEditSession) Blob -> Container{
        Key: "edit-error",
        MaxHeight: tokens.ControlHeight * 2.0,
        FlexShrink: 0.0,
        OverflowY: Overflow.Scroll,
        Padding: Edges(tokens.Spacing, tokens.ControlPadding),
        Text{
            Handle: session.ErrorHandle,
            Content: session.Error ?? "",
            DefaultStyle: tokens.ErrorTextDefault,
            TextWrap: TextWrap.Wrap,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Alert,
                Name: session.Error ?? "",
                Live: AccessibilityLive.Polite,
            },
        },
    }

    private func BuildEditPopover(session DataGridEditSession) Blob {
        if !EditLocation(session, out var row, out var column) {
            return Container{Display: Display.None, Accessibility: Accessibility{Hidden: true}}
        }
        let editorHeight = session.Multiline ? tokens.ControlHeight * 4.0 : tokens.ControlHeight
        let editor = BuildEditor(session, row, column, editorHeight)
        let content = Container{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            FlexDirection: FlexDirection.Column,
            Gap: tokens.ControlGap,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Group,
                Name: "Cell editor",
                Modal: false,
                Relationships: AccessibilityRelationships{LabelledBy: []ElementHandle{session.Anchor}},
            },
            editor,
        }
        if session.Error != nil {
            content.Add(EditError(session))
        }
        return Popover{
            Key: "grid-editor:" + session.Identity.ToString(),
            Open: true,
            Anchor: session.Anchor,
            Content: content,
            InitialFocus: session.Editor,
            DismissOnOutsideClick: false,
            AccessibilityName: "Cell editor popup",
            Style: Style{Width: 280.0},
            OnDismiss: Callback[PopupDismissReason](
                (reason PopupDismissReason) -> {
                    if reason == PopupDismissReason.Escape
                    || reason == PopupDismissReason.OwnerHidden
                    || reason == PopupDismissReason.OwnerClosed {
                        CancelEdit()
                    } else {
                        let _ = CommitEdit(false)
                    }
                }
            ),
        }.Build()
    }
}
