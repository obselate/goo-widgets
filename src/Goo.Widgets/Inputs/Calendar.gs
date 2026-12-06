package Goo.Widgets.Inputs

import Goo
import Goo.Widgets
import System
import System.Collections.Generic
import System.Globalization

/// Date and state passed to a calendar day factory.
/// Configure callbacks edit only the supplied fresh element. Create callbacks return a fresh element or the supplied default.
/// Changing a widget-owned scalar throws. Set its input value instead.
/// Root configuration targets the returned outermost layout element.
public data struct CalendarDay {
    /// Civil date represented by this day cell.
    var Date DateOnly
    /// Indicates that the date belongs to the visible month.
    var CurrentMonth bool
    /// Indicates the caller-selected date.
    var Selected bool
    /// Indicates the resolved local or caller-supplied current date.
    var Today bool
    /// Indicates the date targeted by keyboard navigation.
    var Active bool
    /// Indicates a date that cannot be selected or focused.
    var Disabled bool
}

/// A controlled Gregorian date with optional controlled visible month.
public data struct CalendarInput {
    /// Controlled selected date. Nil means no date is selected.
    var Value DateOnly?
    /// Receives the selected civil date after user activation. The calendar never emits a clear operation. Nil ignores the request.
    var OnChange Action[DateOnly]?
    /// Nil lets the widget own its visible month. Supplied dates are normalized to the first day.
    var Month DateOnly?
    /// Receives the first day of the newly visible month after navigation. Nil ignores the notification.
    var OnMonthChange Action[DateOnly]?
    /// Inclusive earliest selectable civil date. Nil imposes no lower bound.
    var Minimum DateOnly?
    /// Inclusive latest selectable civil date. Nil imposes no upper bound.
    var Maximum DateOnly?
    /// Tests whether a date is unavailable. Nil imposes no extra restriction.
    /// Hosts must not change state in this callback.
    var IsDateDisabled Func[DateOnly, bool]?
    /// Rejects user interaction and applies disabled presentation. False permits interaction.
    var Disabled bool
    /// Defaults to local Today; hosts can supply their own civil date.
    var Today DateOnly?
    /// Culture for date labels and formatting. Nil uses the nearest theme locale. The calendar must be Gregorian.
    var Culture CultureInfo?
    /// First weekday column. Nil uses the selected culture calendar settings.
    var FirstDayOfWeek DayOfWeek?
    /// Root layout width. Nil uses 280 logical pixels.
    var Width Length?
    /// Finite positive day-cell height in logical pixels. Nil uses the theme control height.
    var DayHeight float64?
    /// Optional base style for the month heading text.
    var MonthTextStyle Style?
    /// Optional base style for each day number, applied after the default text styling.
    var DayTextStyle Style?
    /// Accessible name override. Nil uses the widget label or localized default.
    var AccessibilityName string?
    /// Accessible name of the previous-month button. Nil uses localized previous-month text.
    var PreviousMonthLabel string?
    /// Accessible name of the next-month button. Nil uses localized next-month text.
    var NextMonthLabel string?
    /// Runs when Escape is pressed. Nil supplies no escape action.
    var OnEscape Action?
    /// Optional stable root handle. Focusing the root enters the active eligible date.
    var Handle ElementHandle?
    /// Configures the fresh day before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Description, Accessibility.Name, Accessibility.Role, Accessibility.Selected, Disabled, Focusable, Handle, Key, KeyBindings (required entries), OnBlur, OnClick, OnFocus, TabStop.
    var ConfigureDay Action[CalendarInput, CalendarDay, Button]?
    /// Configures the fresh navigation before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Name, Accessibility.Role, Disabled, Focusable, Key, KeyBindings (required entries), OnClick, OnFocus.
    var ConfigureNavigation Action[CalendarInput, int32, Button]?
    /// Configures the fresh weekday before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Name, Accessibility.Role, Key.
    var ConfigureWeekday Action[CalendarInput, DayOfWeek, Text]?
    /// Configures the fresh root before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Name, Accessibility.Role, Disabled, Focusable, Handle, OnFocus, OnKeyDown, TabStop.
    var ConfigureRoot Action[CalendarInput, Container]?
}

/// A six-week calendar with roving date focus, month navigation, and host-owned selection.
public open class Calendar : Cell[CalendarInput], IDisposable {
    private var current CalendarInput
    private var theme WidgetTheme
    private let rootHandle ElementHandle = ElementHandle()
    private let handles Dictionary[int32, ElementHandle] = Dictionary[int32, ElementHandle]()
    private var month DateOnly
    private var ownedMonth DateOnly
    private var active DateOnly?
    private var pending DateOnly?
    private var lastValue DateOnly?
    private var focusedDay DateOnly?
    private var firstWeekday DayOfWeek
    private var initialized bool
    private var disposed bool

    /// Releases subscriptions for mounted day handles.
    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        for handle in handles.Values {
            handle.MetricsChanged -= DayMetrics
        }
        handles.Clear()
    }

    protected override func Build(input CalendarInput) Blob {
        theme = WidgetTheme.Read()
        let width Length = 280.0
        let culture = input.Culture ?? theme.Locale
        current = input with{
            Culture = culture,
            FirstDayOfWeek = input.FirstDayOfWeek ?? culture.DateTimeFormat.FirstDayOfWeek,
            Width = input.Width ?? width,
            DayHeight = input.DayHeight ?? theme.ControlHeight,
            Today = input.Today ?? DateOnly.FromDateTime(DateTime.Today),
            AccessibilityName = input.AccessibilityName ?? theme.Text("Calendar"),
            PreviousMonthLabel = input.PreviousMonthLabel ?? theme.Text("Previous month"),
            NextMonthLabel = input.NextMonthLabel ?? theme.Text("Next month")
        }
        if !Double.IsFinite(current.DayHeight!!) || current.DayHeight!! <= 0.0 {
            throw ArgumentOutOfRangeException("DayHeight")
        }
        if !Enum.IsDefined(current.FirstDayOfWeek!!) {
            throw ArgumentOutOfRangeException("FirstDayOfWeek")
        }
        if input.Minimum != nil && input.Maximum != nil && input.Minimum!!> input.Maximum!! {
            throw ArgumentException("Calendar minimum must not exceed maximum")
        }
        if !(culture.DateTimeFormat.Calendar is GregorianCalendar) {
            throw ArgumentException("Calendar requires a culture using the Gregorian calendar")
        }
        if initialized && firstWeekday != current.FirstDayOfWeek!! {
            if focusedDay != nil {
                pending = focusedDay
            }
            for handle in handles.Values {
                handle.MetricsChanged -= DayMetrics
            }
            handles.Clear()
        }
        firstWeekday = current.FirstDayOfWeek!!
        if !initialized || (input.Month == nil && input.Value != nil && input.Value != lastValue) {
            ownedMonth = Start(input.Value ?? current.Today!!)
            initialized = true
        }
        lastValue = input.Value
        month = Start(input.Month ?? ownedMonth)
        if input.Minimum != nil && month < Start(input.Minimum!!) {
            month = Start(input.Minimum!!)
        }
        if input.Maximum != nil && month > Start(input.Maximum!!) {
            month = Start(input.Maximum!!)
        }
        if input.Month == nil {
            ownedMonth = month
        }
        if active == nil || active!!.Year != month.Year || active!!.Month != month.Month || !Allowed(active!!) {
            let candidate = input.Value != nil && Start(input.Value!!) == month ? input.Value!!.Day: current.Today!!.Day
            active = InMonth(month, candidate)
        }
        let title = month.ToString("MMMM yyyy", culture)
        let heading = Container{
            Key: "heading",
            MinHeight: Math.Max(theme.ControlHeight, current.DayHeight!!),
            FlexShrink: 0.0,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            Gap: theme.ControlGap,
            Navigation(-1),
            Text{
                Key: "month",
                Content: title,
                FlexGrow: 1.0,
                TextAlign: TextAlign.Center,
                FontFamily: theme.HeadingFontFamily,
                FontSize: theme.HeadingFontSize,
                FontWeight: theme.HeadingFontWeight,
                Color: theme.TextColor,
                BasedOn: current.MonthTextStyle,
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Heading,
                    Name: title,
                    Level: 2,
                    Live: AccessibilityLive.Polite
                }
            },
            Navigation(1)
        }
        let grid = Container{
            Key: "grid",
            Gap: theme.Spacing / 2.0,
            Accessibility: Accessibility{Role: AccessibilityRole.Grid, Name: title}
        }
        let weekdays = Container{
            Key: "weekdays",
            Height: 24.0,
            FlexDirection: FlexDirection.Row,
            Accessibility: Accessibility{Role: AccessibilityRole.Row}
        }
        for column in 0 ... 7 {
            let weekday = DayOfWeek((int32(current.FirstDayOfWeek!!) + column) % 7)
            let prepared = Text{
                Content: culture.DateTimeFormat.GetShortestDayName(weekday),
                Color: theme.MutedTextColor,
                FontFamily: theme.FontFamily,
                FontSize: theme.CaptionFontSize,
                FontWeight: theme.CaptionFontWeight,
                TextAlign: TextAlign.Center
            }
            let label = prepared
            if let configure = current.ConfigureWeekday {
                let originalAccessibilityName = (label.Accessibility?.Name ?? "")
                let originalAccessibilityRole = (label.Accessibility?.Role ?? AccessibilityRole(0))
                let originalKey = label.Key
                configure.Invoke(current, weekday, label)
                if (label.Accessibility?.Name ?? "") != originalAccessibilityName {
                    throw InvalidOperationException("Calendar owns Accessibility.Name; set CalendarInput.AccessibilityName instead of changing it in ConfigureWeekday")
                }
                if (label.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                    throw InvalidOperationException("Calendar owns Accessibility.Role; configure CalendarInput instead of changing it in ConfigureWeekday")
                }
                if label.Key != originalKey {
                    throw InvalidOperationException("Calendar owns Key; configure CalendarInput instead of changing it in ConfigureWeekday")
                }
            }
            label.Key = "weekday-" + column.ToString()
            label.FlexGrow = 1.0
            label.FlexBasis = 0.0
            label.MinWidth = 0.0
            let labelAccessibility = if let configured = label.Accessibility { Accessibility{...configured} } else { Accessibility{} }
            labelAccessibility.Role = AccessibilityRole.ColumnHeader
            labelAccessibility.Name = culture.DateTimeFormat.GetDayName(weekday)
            label.Accessibility = labelAccessibility
            weekdays.Children.Add(label)
        }
        grid.Children.Add(weekdays)
        let offset = (int32(month.DayOfWeek) - int32(current.FirstDayOfWeek!!) + 7) % 7
        let first = month.DayNumber - offset
        let visible = HashSet[int32]()
        for week in 0 ... 6 {
            let row = Container{
                Key: "week-" + (first + week * 7).ToString(),
                FlexDirection: FlexDirection.Row,
                Gap: theme.Spacing / 2.0,
                Accessibility: Accessibility{Role: AccessibilityRole.Row}
            }
            for column in 0 ... 7 {
                let number = first + week * 7 + column
                if number < DateOnly.MinValue.DayNumber || number > DateOnly.MaxValue.DayNumber {
                    row.Children.Add(
                        Container{
                            Key: "empty-" + column.ToString(),
                            FlexGrow: 1.0,
                            FlexBasis: 0.0,
                            Height: current.DayHeight!!,
                            Accessibility: Accessibility{Hidden: true}
                        }
                    )
                    continue
                }
                let date = DateOnly.FromDayNumber(number)
                visible.Add(number)
                row.Children.Add(
                    Day(
                        CalendarDay{
                            Date: date,
                            CurrentMonth: Start(date) == month,
                            Selected: input.Value == date,
                            Today: current.Today == date,
                            Active: active == date,
                            Disabled: !Allowed(date)
                        }
                    )
                )
            }
            grid.Children.Add(row)
        }
        let removed = List[int32]()
        for pair in handles {
            if !visible.Contains(pair.Key) {
                pair.Value.MetricsChanged -= DayMetrics
                removed.Add(pair.Key)
            }
        }
        for number in removed {
            handles.Remove(number)
        }
        var root = Container{
            LineHeight: theme.LineHeight,
            Width: current.Width!!,
            MinWidth: 0.0,
            Padding: theme.ControlPadding,
            Gap: theme.ControlGap,
            BackgroundColor: theme.PanelColor,
            BorderRadius: theme.PanelRadius!!,
            Color: theme.TextColor,
        }
        root.Children.Clear()
        root.Children.Add(heading)
        root.Children.Add(grid)
        if let configure = current.ConfigureRoot {
            let originalAccessibilityName = (root.Accessibility?.Name ?? "")
            let originalAccessibilityRole = (root.Accessibility?.Role ?? AccessibilityRole(0))
            let originalDisabled = root.Disabled
            let originalFocusable = root.Focusable
            let originalHandle = root.Handle
            let originalOnFocus = root.OnFocus
            let originalOnKeyDown = root.OnKeyDown
            let originalTabStop = root.TabStop
            configure.Invoke(current, root)
            if (root.Accessibility?.Name ?? "") != originalAccessibilityName {
                throw InvalidOperationException("Calendar owns Accessibility.Name; set CalendarInput.AccessibilityName instead of changing it in ConfigureRoot")
            }
            if (root.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                throw InvalidOperationException("Calendar owns Accessibility.Role; configure CalendarInput instead of changing it in ConfigureRoot")
            }
            if root.Disabled != originalDisabled {
                throw InvalidOperationException("Calendar owns Disabled; set CalendarInput.Disabled instead of changing it in ConfigureRoot")
            }
            if root.Focusable != originalFocusable {
                throw InvalidOperationException("Calendar owns Focusable; configure CalendarInput instead of changing it in ConfigureRoot")
            }
            if root.Handle != originalHandle {
                throw InvalidOperationException("Calendar owns Handle; set CalendarInput.Handle instead of changing it in ConfigureRoot")
            }
            if root.OnFocus != originalOnFocus {
                throw InvalidOperationException("Calendar owns OnFocus; configure CalendarInput instead of changing it in ConfigureRoot")
            }
            if root.OnKeyDown != originalOnKeyDown {
                throw InvalidOperationException("Calendar owns OnKeyDown; configure CalendarInput instead of changing it in ConfigureRoot")
            }
            if root.TabStop != originalTabStop {
                throw InvalidOperationException("Calendar owns TabStop; configure CalendarInput instead of changing it in ConfigureRoot")
            }
        }
        root.Handle = current.Handle ?? rootHandle
        root.Direction = theme.Direction
        root.Focusable = !current.Disabled
        root.TabStop = active == nil && !current.Disabled
        root.Disabled = current.Disabled
        root.OnFocus = (event FocusEvent) -> {
            event.StopPropagation()
            if active != nil {
                Focus(active!!)
            }
        }
        root.OnKeyDown = KeyDown
        let rootAccessibility = if let configured = root.Accessibility { Accessibility{...configured} } else { Accessibility{} }
        rootAccessibility.Role = AccessibilityRole.Group
        rootAccessibility.Name = current.AccessibilityName!!
        root.Accessibility = rootAccessibility
        return root
    }

    private func Start(date DateOnly) DateOnly -> DateOnly(date.Year, date.Month, 1)

    private func Allowed(date DateOnly) bool -> !current.Disabled
    && (current.Minimum == nil || date >= current.Minimum!!)
    && (current.Maximum == nil || date <= current.Maximum!!)
    && !(current.IsDateDisabled?.Invoke(date) ?? false)

    private func InMonth(value DateOnly, preferred int32) DateOnly? {
        let count = DateTime.DaysInMonth(value.Year, value.Month)
        let day = Math.Min(count, preferred)
        for distance in 0 ... count {
            if day + distance <= count {
                let date = DateOnly(value.Year, value.Month, day + distance)
                if Allowed(date) {
                    return date
                }
            }
            if distance > 0 && day - distance > 0 {
                let date = DateOnly(value.Year, value.Month, day - distance)
                if Allowed(date) {
                    return date
                }
            }
        }
        return nil
    }

    private func CanMonth(delta int32) bool {
        let number = (month.Year - 1) * 12 + month.Month - 1 + delta
        if current.Disabled || number < 0 || number >= 9999 * 12 {
            return false
        }
        let target = month.AddMonths(delta)
        return (current.Minimum == nil || target >= Start(current.Minimum!!)) &&
            (current.Maximum == nil || target <= Start(current.Maximum!!))
    }

    private func Navigation(delta int32) Button {
        var button = Button{
            Width: theme.ControlHeight,
            Height: theme.ControlHeight,
            Padding: 0.0,
            BackgroundColor: theme.PanelColor,
            BorderRadius: theme.ControlRadius!!,
            TransitionMs: theme.TransitionMs,
            TransitionEasing: Easing.EaseOut,
            TransitionProperties: theme.InteractionTransitions,
        }
        button.Children.Clear()
        button.Children.Add(
            Text{
                Content: delta < 0 ? "‹": "›",
                FontFamily: theme.FontFamily,
                FontSize: theme.HeadingFontSize,
                FontWeight: theme.HeadingFontWeight,
                Color: theme.TextColor,
            }
        )
        if let configure = current.ConfigureNavigation {
            let originalAccessibilityName = (button.Accessibility?.Name ?? "")
            let originalAccessibilityRole = (button.Accessibility?.Role ?? AccessibilityRole(0))
            let originalDisabled = button.Disabled
            let originalFocusable = button.Focusable
            let originalKey = button.Key
            let originalOnClick = button.OnClick
            let originalOnFocus = button.OnFocus
            configure.Invoke(current, delta, button)
            if (button.Accessibility?.Name ?? "") != originalAccessibilityName {
                throw InvalidOperationException("Calendar owns Accessibility.Name; set CalendarInput.AccessibilityName instead of changing it in ConfigureNavigation")
            }
            if (button.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                throw InvalidOperationException("Calendar owns Accessibility.Role; configure CalendarInput instead of changing it in ConfigureNavigation")
            }
            if button.Disabled != originalDisabled {
                throw InvalidOperationException("Calendar owns Disabled; set CalendarInput.Disabled instead of changing it in ConfigureNavigation")
            }
            if button.Focusable != originalFocusable {
                throw InvalidOperationException("Calendar owns Focusable; configure CalendarInput instead of changing it in ConfigureNavigation")
            }
            if button.Key != originalKey {
                throw InvalidOperationException("Calendar owns Key; configure CalendarInput instead of changing it in ConfigureNavigation")
            }
            if button.OnClick != originalOnClick {
                throw InvalidOperationException("Calendar owns OnClick; configure CalendarInput instead of changing it in ConfigureNavigation")
            }
            if button.OnFocus != originalOnFocus {
                throw InvalidOperationException("Calendar owns OnFocus; configure CalendarInput instead of changing it in ConfigureNavigation")
            }
        }
        theme.ApplyInteraction(button, InteractionFamily.Button)
        button.Key = delta < 0 ? "previous": "next"
        button.Disabled = !CanMonth(delta)
        button.Focusable = !button.Disabled
        button.OnClick = () -> MoveMonth(delta)
        WidgetKeyBindings.BindActivation(button)
        button.OnFocus = (event FocusEvent) -> event.StopPropagation()
        let buttonAccessibility = if let configured = button.Accessibility { Accessibility{...configured} } else { Accessibility{} }
        buttonAccessibility.Role = AccessibilityRole.Button
        buttonAccessibility.Name = delta < 0 ? current.PreviousMonthLabel!!: current.NextMonthLabel!!
        button.Accessibility = buttonAccessibility
        return button
    }

    private func Day(day CalendarDay) Button {
        let date = day.Date
        var button = Button{
            Padding: 0.0,
            BorderRadius: theme.ControlRadius!!,
            BackgroundColor: day.Selected ? theme.AccentColor: Color.Transparent,
            HoverStyle: day.Selected ? Style{BackgroundColor: theme.AccentHoverColor}: nil,
            ActiveStyle: day.Selected ? Style{BackgroundColor: theme.AccentPressedColor}: nil,
            TransitionMs: theme.TransitionMs,
            TransitionEasing: Easing.EaseOut,
            TransitionProperties: theme.InteractionTransitions,
            BorderWidth: day.Today ? theme.BorderWidth: 0.0,
            BorderColor: theme.AccentColor,
            FocusStyle: Style{BasedOn: theme.FocusStyle, OutlineOffset: -theme.FocusRingWidth},
        }
        button.Children.Clear()
        button.Children.Add(
            Text{
                Content: date.Day.ToString(current.Culture!!),
                FontFamily: theme.FontFamily,
                FontSize: theme.FontSize,
                FontWeight: theme.FontWeight,
                Color: if day.Disabled {
                    theme.DisabledTextColor
                } else if day.Selected {
                    theme.OnAccentColor
                } else if day.CurrentMonth {
                    theme.TextColor
                } else {
                    theme.FaintTextColor
                },
                BasedOn: current.DayTextStyle
            }
        )
        if let configure = current.ConfigureDay {
            let originalAccessibilityDescription = (button.Accessibility?.Description ?? "")
            let originalAccessibilityName = (button.Accessibility?.Name ?? "")
            let originalAccessibilityRole = (button.Accessibility?.Role ?? AccessibilityRole(0))
            let originalAccessibilitySelected = button.Accessibility?.Selected
            let originalDisabled = button.Disabled
            let originalFocusable = button.Focusable
            let originalHandle = button.Handle
            let originalKey = button.Key
            let originalOnBlur = button.OnBlur
            let originalOnClick = button.OnClick
            let originalOnFocus = button.OnFocus
            let originalTabStop = button.TabStop
            configure.Invoke(current, day, button)
            if (button.Accessibility?.Description ?? "") != originalAccessibilityDescription {
                throw InvalidOperationException("Calendar owns Accessibility.Description; configure CalendarInput instead of changing it in ConfigureDay")
            }
            if (button.Accessibility?.Name ?? "") != originalAccessibilityName {
                throw InvalidOperationException("Calendar owns Accessibility.Name; set CalendarInput.AccessibilityName instead of changing it in ConfigureDay")
            }
            if (button.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                throw InvalidOperationException("Calendar owns Accessibility.Role; configure CalendarInput instead of changing it in ConfigureDay")
            }
            if button.Accessibility?.Selected != originalAccessibilitySelected {
                throw InvalidOperationException("Calendar owns Accessibility.Selected; configure CalendarInput instead of changing it in ConfigureDay")
            }
            if button.Disabled != originalDisabled {
                throw InvalidOperationException("Calendar owns Disabled; set CalendarInput.Disabled instead of changing it in ConfigureDay")
            }
            if button.Focusable != originalFocusable {
                throw InvalidOperationException("Calendar owns Focusable; configure CalendarInput instead of changing it in ConfigureDay")
            }
            if button.Handle != originalHandle {
                throw InvalidOperationException("Calendar owns Handle; set CalendarInput.Handle instead of changing it in ConfigureDay")
            }
            if button.Key != originalKey {
                throw InvalidOperationException("Calendar owns Key; configure CalendarInput instead of changing it in ConfigureDay")
            }
            if button.OnBlur != originalOnBlur {
                throw InvalidOperationException("Calendar owns OnBlur; configure CalendarInput instead of changing it in ConfigureDay")
            }
            if button.OnClick != originalOnClick {
                throw InvalidOperationException("Calendar owns OnClick; configure CalendarInput instead of changing it in ConfigureDay")
            }
            if button.OnFocus != originalOnFocus {
                throw InvalidOperationException("Calendar owns OnFocus; configure CalendarInput instead of changing it in ConfigureDay")
            }
            if button.TabStop != originalTabStop {
                throw InvalidOperationException("Calendar owns TabStop; configure CalendarInput instead of changing it in ConfigureDay")
            }
        }
        theme.ApplyInteraction(button, InteractionFamily.Toggle, day.Selected)
        button.Key = date.DayNumber.ToString()
        button.Handle = Handle(date)
        button.FlexGrow = 1.0
        button.FlexBasis = 0.0
        button.MinWidth = 0.0
        button.Height = current.DayHeight!!
        button.Disabled = day.Disabled
        button.Focusable = !day.Disabled
        button.TabStop = day.Active && !day.Disabled
        button.OnClick = () -> Select(date)
        WidgetKeyBindings.BindActivation(button)
        button.OnFocus = (event FocusEvent) -> {
            event.StopPropagation()
            active = date
            focusedDay = date
            Rebuild()
        }
        button.OnBlur = (event FocusEvent) -> {
            if focusedDay == date {
                focusedDay = nil
            }
        }
        let buttonAccessibility = if let configured = button.Accessibility { Accessibility{...configured} } else { Accessibility{} }
        buttonAccessibility.Role = AccessibilityRole.GridCell
        buttonAccessibility.Name = date.ToString("D", current.Culture!!)
        buttonAccessibility.Selected = day.Selected
        buttonAccessibility.Description = day.Today ? theme.Text("Today"): ""
        button.Accessibility = buttonAccessibility
        return button
    }

    private func Handle(date DateOnly) ElementHandle {
        if !handles.TryGetValue(date.DayNumber, out var handle) {
            handle = ElementHandle()
            handle.MetricsChanged += DayMetrics
            handles.Add(date.DayNumber, handle)
        }
        return handle
    }

    private func Focus(date DateOnly) {
        active = date
        let handle = Handle(date)
        pending = handle.Focus() ? nil: date
        if pending == nil {
            handle.ScrollIntoView()
        }
        Rebuild()
    }

    private func DayMetrics(metrics ElementMetrics) {
        if disposed || pending == nil || !metrics.IsMounted {
            return
        }
        let target = pending!!
        if handles.TryGetValue(target.DayNumber, out var handle) && handle.IsMounted {
            pending = nil
            handle.Focus()
            handle.ScrollIntoView()
        }
    }

    private func ShowMonth(value DateOnly) {
        ownedMonth = Start(value)
        InvokeInputCallback(current.OnMonthChange, ownedMonth)
        Rebuild()
    }

    private func MoveMonth(delta int32) {
        if !CanMonth(delta) {
            return
        }
        let target = month.AddMonths(delta)
        let date = InMonth(target, active?.Day ?? 1)
        ShowMonth(target)
        if date != nil {
            Focus(date)
        }
    }

    private func Select(date DateOnly) {
        if !Allowed(date) {
            return
        }
        if Start(date) != month {
            ShowMonth(date)
        }
        InvokeInputCallback(current.OnChange, date)
    }

    private func KeyDown(event KeyEvent) {
        if event.Key == Key.Escape && current.OnEscape != nil {
            event.PreventDefault()
            event.StopPropagation()
            if !event.Repeat {
                InvokeInputCallback(current.OnEscape)
            }
            return
        }
        if event.Key == Key.PageUp || event.Key == Key.PageDown {
            event.PreventDefault()
            event.StopPropagation()
            MoveMonth((event.Key == Key.PageUp ? -1: 1) * (event.Modifiers.Shift ? 12: 1))
            return
        }
        let origin = active ?? month
        var step = RovingFocus.Step(event.Key, AccessibilityOrientation.Unspecified, 7, theme.RightToLeft)
        var number = origin.DayNumber
        var attempts = 42
        if step == 0 && (event.Key == Key.Home || event.Key == Key.End) {
            let offset = (int32(origin.DayOfWeek) - int32(current.FirstDayOfWeek!!) + 7) % 7
            number -= offset
            if event.Key == Key.End {
                number += 6
            }
            step = event.Key == Key.Home ? 1: -1
            number -= step
            attempts = 7
        } else if step == 0 {
            return
        }
        event.PreventDefault()
        event.StopPropagation()
        for attempt in 0 ... attempts {
            number += step
            if number < DateOnly.MinValue.DayNumber || number > DateOnly.MaxValue.DayNumber {
                return
            }
            let date = DateOnly.FromDayNumber(number)
            if Allowed(date) {
                if Start(date) != month {
                    ShowMonth(date)
                }
                Focus(date)
                return
            }
        }
    }
}
