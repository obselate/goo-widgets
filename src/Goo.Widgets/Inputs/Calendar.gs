package Goo.Widgets

import Goo
import System
import System.Collections.Generic
import System.Globalization

/// Displays a six-week Gregorian calendar grid with month navigation and roving keyboard focus.
public data struct Calendar {
    private var key string?
    private var handle ElementHandle?
    private var value DateOnly?
    private var onChange Callback[DateOnly]
    private var month DateOnly?
    private var onMonthChange Callback[DateOnly]
    private var minimum DateOnly?
    private var maximum DateOnly?
    private var isDateDisabled Func[DateOnly, bool]?
    private var today DateOnly?
    private var culture CultureInfo?
    private var firstDayOfWeek DayOfWeek?
    private var previousMonthLabel string?
    private var nextMonthLabel string?
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var onEscape Callback
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var headerStyle Style?
    private var dayStyle Style?

    /// Creates an empty calendar with no selected date.
    public init() { }

    /// Creates a calendar with a selected date, optional selection callback, and optional visible month.
    public init(value DateOnly?, onChange Callback[DateOnly] = default(Callback[DateOnly]), month DateOnly? = nil) {
        this.value = value
        this.onChange = onChange
        this.month = month
    }

    /// Gets the reconciliation key for the mounted calendar cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the calendar root container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the controlled selected civil date. Nil leaves all dates unselected.
    public prop Value DateOnly? {
        get -> value;
        init -> this.value = value
    }
    /// Gets the callback invoked with the chosen civil date after activation.
    public prop OnChange Callback[DateOnly] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the controlled visible month, normalized to its first day. Nil lets the widget own the visible month.
    public prop Month DateOnly? {
        get -> month;
        init -> month = value
    }
    /// Gets the callback invoked with the first day of the newly visible month after navigation.
    public prop OnMonthChange Callback[DateOnly] {
        get -> onMonthChange;
        init -> onMonthChange = value
    }
    /// Gets the inclusive earliest selectable civil date.
    public prop Minimum DateOnly? {
        get -> minimum;
        init -> minimum = value
    }
    /// Gets the inclusive latest selectable civil date.
    public prop Maximum DateOnly? {
        get -> maximum;
        init -> maximum = value
    }
    /// Gets an optional predicate identifying unavailable dates.
    public prop IsDateDisabled Func[DateOnly, bool]? {
        get -> isDateDisabled;
        init -> isDateDisabled = value
    }
    /// Gets the civil date highlighted as today. Nil uses the local system date.
    public prop Today DateOnly? {
        get -> today;
        init -> today = value
    }
    /// Gets the Gregorian culture used for month headings, weekday labels, and date names.
    public prop Culture CultureInfo? {
        get -> culture;
        init -> culture = value
    }
    /// Gets the first weekday column. Nil uses the culture setting.
    public prop FirstDayOfWeek DayOfWeek? {
        get -> firstDayOfWeek;
        init -> firstDayOfWeek = value
    }
    /// Gets the accessible name for the previous-month button. Nil uses "Previous month".
    public prop PreviousMonthLabel string? {
        get -> previousMonthLabel;
        init -> previousMonthLabel = value
    }
    /// Gets the accessible name for the next-month button. Nil uses "Next month".
    public prop NextMonthLabel string? {
        get -> nextMonthLabel;
        init -> nextMonthLabel = value
    }
    /// Gets the control density applied to header navigation buttons and day cells.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether selection is prevented while preserving keyboard browsing.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether user interaction is rejected and disabled styling is applied.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the callback invoked when Escape is pressed inside the calendar.
    public prop OnEscape Callback {
        get -> onEscape;
        init -> onEscape = value
    }
    /// Gets the accessible group name. Nil uses "Calendar".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes merged onto the root container.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root container.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on the header navigation row.
    public prop HeaderStyle Style? {
        get -> headerStyle;
        init -> headerStyle = value
    }
    /// Gets an optional style override applied through BasedOn on each day button.
    public prop DayStyle Style? {
        get -> dayStyle;
        init -> dayStyle = value
    }

    /// Mounts a stateful calendar cell for these props.
    public func Build() Blob -> Cell.Mount[Calendar, CalendarCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Calendar) Blob -> widget.Build()
}

internal class CalendarCell : Cell[Calendar], IDisposable {
    private let rootHandle ElementHandle = ElementHandle()
    private let dayHandles Dictionary[int32, ElementHandle] = Dictionary[int32, ElementHandle]()
    private var visibleMonth DateOnly
    private var ownedMonth DateOnly
    private var activeDate DateOnly?
    private var pendingFocus DateOnly?
    private var lastValue DateOnly?
    private var focusedDay DateOnly?
    private var resolvedFirstWeekday DayOfWeek
    private var rightToLeft bool
    private var initialized bool
    private var disposed bool

    public init() { }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        for handle in dayHandles.Values {
            handle.MetricsChanged -= onDayMetrics
        }
        dayHandles.Clear()
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        if let min = props.Minimum {
            if let max = props.Maximum {
                if min > max {
                    throw ArgumentOutOfRangeException("Minimum", "Calendar minimum must not exceed maximum.")
                }
            }
        }
        if let firstDay = props.FirstDayOfWeek {
            if !Enum.IsDefined(firstDay) {
                throw ArgumentOutOfRangeException("FirstDayOfWeek")
            }
        }
        let culture = props.Culture ?? CultureInfo.CurrentCulture
        if !(culture.DateTimeFormat.Calendar is GregorianCalendar) {
            throw ArgumentException("Calendar requires a culture using the Gregorian calendar.")
        }

        let firstDay = props.FirstDayOfWeek ?? culture.DateTimeFormat.FirstDayOfWeek
        let today = props.Today ?? DateOnly.FromDateTime(DateTime.Today)
        if initialized && resolvedFirstWeekday != firstDay {
            if let currentFocused = focusedDay {
                pendingFocus = currentFocused
            }
            for handle in dayHandles.Values {
                handle.MetricsChanged -= onDayMetrics
            }
            dayHandles.Clear()
        }
        resolvedFirstWeekday = firstDay

        if !initialized || (props.Month == nil && props.Value != nil && props.Value != lastValue) {
            ownedMonth = startOfMonth(props.Value ?? today)
            initialized = true
        }
        lastValue = props.Value

        visibleMonth = startOfMonth(props.Month ?? ownedMonth)
        if let min = props.Minimum {
            let minMonth = startOfMonth(min)
            if visibleMonth < minMonth {
                visibleMonth = minMonth
            }
        }
        if let max = props.Maximum {
            let maxMonth = startOfMonth(max)
            if visibleMonth > maxMonth {
                visibleMonth = maxMonth
            }
        }
        if props.Month == nil {
            ownedMonth = visibleMonth
        }

        var activeValid = false
        if let currentActive = activeDate {
            if currentActive.Year == visibleMonth.Year
            && currentActive.Month == visibleMonth.Month
            && isAllowed(currentActive) {
                activeValid = true
            }
        }
        if !activeValid {
            var candidateDay = today.Day
            if let selected = props.Value {
                if startOfMonth(selected) == visibleMonth {
                    candidateDay = selected.Day
                }
            }
            activeDate = firstInMonth(visibleMonth, candidateDay)
        }

        let title = visibleMonth.ToString("MMMM yyyy", culture)
        let header = Row{
            Key: "heading",
            Width: Length.Percent(100.0),
            AlignItems: AlignItems.Center,
            Gap: tokens.ControlGap,
            BasedOn: props.HeaderStyle,
            OnFocus: (e FocusEvent) -> e.StopPropagation(),
            IconButton{
                Key: "previous",
                Icon: ControlGlyphs.Icon(
                    tokens.RightToLeft ? ControlGlyphs.ChevronRight : ControlGlyphs.ChevronLeft,
                    16.0
                ),
                AccessibilityName: props.PreviousMonthLabel ?? "Previous month",
                Variant: ButtonVariant.Ghost,
                Density: props.Density,
                Disabled: !canMoveMonth(-1),
                OnClick: Callback(() -> moveMonth(-1)),
            }.Build(),
            Text{
                Key: "month",
                Content: title,
                FlexGrow: 1.0,
                MinWidth: 0.0,
                TextAlign: TextAlign.Center,
                DefaultStyle: tokens.HeadingTextDefault,
                FontSize: tokens.FontSize,
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Heading,
                    Name: title,
                    Level: 2,
                    Live: AccessibilityLive.Polite,
                },
            },
            IconButton{
                Key: "next",
                Icon: ControlGlyphs.Icon(
                    tokens.RightToLeft ? ControlGlyphs.ChevronLeft : ControlGlyphs.ChevronRight,
                    16.0
                ),
                AccessibilityName: props.NextMonthLabel ?? "Next month",
                Variant: ButtonVariant.Ghost,
                Density: props.Density,
                Disabled: !canMoveMonth(1),
                OnClick: Callback(() -> moveMonth(1)),
            }.Build(),
        }

        let grid = Column{
            Key: "grid",
            Width: Length.Percent(100.0),
            Gap: tokens.Spacing * 0.5,
            Accessibility: Accessibility{Role: AccessibilityRole.Grid, Name: title},
        }

        let weekdays = Row{
            Key: "weekdays",
            Width: Length.Percent(100.0),
            Height: 24.0,
            AlignItems: AlignItems.Center,
            Accessibility: Accessibility{Role: AccessibilityRole.Row},
        }
        for column in 0 ... 7 {
            let weekday = DayOfWeek((int32(firstDay) + column) % 7)
            weekdays.Add(
                Text{
                    Key: "weekday-${column}",
                    Content: culture.DateTimeFormat.GetShortestDayName(weekday),
                    FlexGrow: 1.0,
                    FlexBasis: 0.0,
                    MinWidth: 0.0,
                    DefaultStyle: tokens.CalendarWeekdayDefault,
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.ColumnHeader,
                        Name: culture.DateTimeFormat.GetDayName(weekday),
                    },
                }
            )
        }
        grid.Add(weekdays)

        let offset = (int32(visibleMonth.DayOfWeek) - int32(firstDay) + 7) % 7
        let firstNumber = visibleMonth.DayNumber - offset
        let visibleDays = HashSet[int32]()
        let dayHeight = tokens.ControlHeightFor(props.Density)
        for week in 0 ... 6 {
            let row = Row{
                Key: "week-${firstNumber + week * 7}",
                Width: Length.Percent(100.0),
                Gap: tokens.Spacing * 0.5,
                Accessibility: Accessibility{Role: AccessibilityRole.Row},
            }
            for column in 0 ... 7 {
                let dayNumber = firstNumber + week * 7 + column
                if dayNumber < DateOnly.MinValue.DayNumber || dayNumber > DateOnly.MaxValue.DayNumber {
                    row.Add(
                        Container{
                            Key: "empty-${column}",
                            FlexGrow: 1.0,
                            FlexBasis: 0.0,
                            Height: dayHeight,
                            Accessibility: Accessibility{Hidden: true},
                        }
                    )
                    continue
                }
                let date = DateOnly.FromDayNumber(dayNumber)
                visibleDays.Add(dayNumber)
                row.Add(buildDay(date, today, culture, props, tokens))
            }
            grid.Add(row)
        }

        if dayHandles.Count > 0 {
            var stale List[int32]?
            for entry in dayHandles {
                if !visibleDays.Contains(entry.Key) {
                    entry.Value.MetricsChanged -= onDayMetrics
                    if stale == nil {
                        stale = List[int32]()
                    }
                    stale.Add(entry.Key)
                }
            }
            if let removed = stale {
                for key in removed {
                    dayHandles.Remove(key)
                }
            }
        }

        return Column{
            Handle: props.Handle ?? rootHandle,
            DefaultStyle: tokens.CalendarRootDefault,
            Class: WidgetStyles.MergeClass("panel", props.Class),
            BasedOn: props.Style,
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            TabStop: activeDate == nil && !props.Disabled,
            OnFocus: (e FocusEvent) -> onRootFocus(e),
            OnKeyDown: (e KeyEvent) -> handleKeyDown(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Group,
                Name: props.AccessibilityName ?? "Calendar",
                ReadOnly: props.ReadOnly,
            },
            header,
            grid,
        }
    }

    private func buildDay(
        date DateOnly,
        today DateOnly,
        culture CultureInfo,
        props Calendar,
        tokens WidgetTokens
    ) Blob {
        let inCurrentMonth = startOfMonth(date) == visibleMonth
        let isSelected = props.Value == date
        let isToday = today == date
        let isActive = activeDate == date
        let dayDisabled = !isAllowed(date)
        let interactive = !dayDisabled && !props.ReadOnly

        let button = Button{
            Key: date.DayNumber.ToString(),
            Handle: handleFor(date),
            DefaultStyle: tokens.CalendarDayDefault(isSelected, isToday, !inCurrentMonth),
            Class: isSelected ? "selected" : "ghost",
            BasedOn: tokens.CalendarDayLayout(props.Density),
            FlexGrow: 1.0,
            FlexBasis: 0.0,
            MinWidth: 0.0,
            Disabled: dayDisabled,
            Focusable: !dayDisabled,
            TabStop: isActive && !dayDisabled,
            Cursor: interactive ? Cursor.Pointer : Cursor.Default,
            OnClick: interactive ? Callback(() -> selectDate(date)) : Callback.Empty,
            OnFocus: (e FocusEvent) -> onDayFocus(date, e),
            OnBlur: (_ FocusEvent) -> onDayBlur(date),
            Accessibility: Accessibility{
                Role: AccessibilityRole.GridCell,
                Name: date.ToString("D", culture),
                Selected: isSelected,
                Description: isToday ? "Today" : "",
            },
            Text{Content: date.Day.ToString(culture)},
        }
        if let customDayStyle = props.DayStyle {
            button.BasedOn = customDayStyle
        }
        return button
    }

    private func startOfMonth(date DateOnly) DateOnly -> DateOnly(date.Year, date.Month, 1)

    private func isAllowed(date DateOnly) bool {
        if Props.Disabled {
            return false
        }
        if let min = Props.Minimum {
            if date < min {
                return false
            }
        }
        if let max = Props.Maximum {
            if date > max {
                return false
            }
        }
        if let predicate = Props.IsDateDisabled {
            if predicate.Invoke(date) {
                return false
            }
        }
        return true
    }

    private func firstInMonth(monthStart DateOnly, preferredDay int32) DateOnly? {
        let count = DateTime.DaysInMonth(monthStart.Year, monthStart.Month)
        let day = Math.Min(count, Math.Max(1, preferredDay))
        for distance in 0 ... count {
            if day + distance <= count {
                let candidate = DateOnly(monthStart.Year, monthStart.Month, day + distance)
                if isAllowed(candidate) {
                    return candidate
                }
            }
            if distance > 0 && day - distance > 0 {
                let candidate = DateOnly(monthStart.Year, monthStart.Month, day - distance)
                if isAllowed(candidate) {
                    return candidate
                }
            }
        }
        return nil
    }

    private func canMoveMonth(delta int32) bool {
        let index = (visibleMonth.Year - 1) * 12 + visibleMonth.Month - 1 + delta
        if Props.Disabled || index < 0 || index >= 9999 * 12 {
            return false
        }
        let target = visibleMonth.AddMonths(delta)
        if let min = Props.Minimum {
            if target < startOfMonth(min) {
                return false
            }
        }
        if let max = Props.Maximum {
            if target > startOfMonth(max) {
                return false
            }
        }
        return true
    }

    private func handleFor(date DateOnly) ElementHandle {
        if !dayHandles.TryGetValue(date.DayNumber, out var handle) {
            handle = ElementHandle()
            handle.MetricsChanged += onDayMetrics
            dayHandles.Add(date.DayNumber, handle)
        }
        return handle
    }

    private func focusDate(date DateOnly) {
        activeDate = date
        let handle = handleFor(date)
        if handle.Focus() {
            pendingFocus = nil
            let _ = handle.ScrollIntoView()
        } else {
            pendingFocus = date
        }
        Rebuild()
    }

    private func onDayMetrics(metrics ElementMetrics) {
        if disposed || !metrics.IsMounted {
            return
        }
        guard let target = pendingFocus else {
            return
        }
        if dayHandles.TryGetValue(target.DayNumber, out var handle) {
            if handle.IsMounted {
                pendingFocus = nil
                let _ = handle.Focus()
                let _ = handle.ScrollIntoView()
            }
        }
    }

    private func onRootFocus(e FocusEvent) {
        e.StopPropagation()
        if let target = activeDate {
            focusDate(target)
        }
    }

    private func onDayFocus(date DateOnly, e FocusEvent) {
        e.StopPropagation()
        activeDate = date
        focusedDay = date
        Rebuild()
    }

    private func onDayBlur(date DateOnly) {
        if focusedDay == date {
            focusedDay = nil
        }
    }

    private func showMonth(target DateOnly) {
        let normalized = startOfMonth(target)
        ownedMonth = normalized
        Props.OnMonthChange.Invoke(normalized)
        Rebuild()
    }

    private func moveMonth(delta int32) {
        if !canMoveMonth(delta) {
            return
        }
        let target = visibleMonth.AddMonths(delta)
        let preferred = activeDate?.Day ?? 1
        let targetDate = firstInMonth(target, preferred)
        showMonth(target)
        if let focusTarget = targetDate {
            focusDate(focusTarget)
        }
    }

    private func selectDate(date DateOnly) {
        if Props.Disabled || Props.ReadOnly || !isAllowed(date) {
            return
        }
        if startOfMonth(date) != visibleMonth {
            showMonth(date)
        }
        Props.OnChange.Invoke(date)
    }

    private func handleKeyDown(e KeyEvent) bool {
        if Props.Disabled {
            return false
        }
        if e.Key == Key.Escape {
            if !Props.OnEscape.IsEmpty {
                e.PreventDefault()
                e.StopPropagation()
                if !e.Repeat {
                    Props.OnEscape.Invoke()
                }
                return true
            }
            return false
        }
        if e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key == Key.PageUp || e.Key == Key.PageDown {
            e.PreventDefault()
            e.StopPropagation()
            let direction = e.Key == Key.PageUp ? -1 : 1
            moveMonth(direction * (e.Modifiers.HasShift ? 12 : 1))
            return true
        }
        if e.Modifiers.HasShift {
            return false
        }
        let origin = activeDate ?? visibleMonth
        var step = RovingFocus.Step(e.Key, AccessibilityOrientation.Unspecified, 7, rightToLeft)
        var dayNumber = origin.DayNumber
        var attempts = 42
        if step == 0 && (e.Key == Key.Home || e.Key == Key.End) {
            let offset = (int32(origin.DayOfWeek) - int32(resolvedFirstWeekday) + 7) % 7
            dayNumber -= offset
            if e.Key == Key.End {
                dayNumber += 6
            }
            step = e.Key == Key.Home ? 1 : -1
            dayNumber -= step
            attempts = 7
        } else if step == 0 {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        for _ in 0 ... attempts {
            dayNumber += step
            if dayNumber < DateOnly.MinValue.DayNumber || dayNumber > DateOnly.MaxValue.DayNumber {
                return true
            }
            let date = DateOnly.FromDayNumber(dayNumber)
            if isAllowed(date) {
                if startOfMonth(date) != visibleMonth {
                    showMonth(date)
                }
                focusDate(date)
                return true
            }
        }
        return true
    }
}
