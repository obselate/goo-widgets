package Goo.Widgets.Tests

import Goo
import Goo.Widgets
import System
import System.Collections.Generic
import Xunit

internal class Wave2InteractiveCell : Cell {
    internal var ActionClicks int32
    internal var Toggled bool
    internal var Checked bool
    internal var Indeterminate bool = true
    internal var SwitchOn bool
    internal var RadioId string = "a"
    internal var SingleToggleId string = "day"
    internal var MultiToggleIds IReadOnlyList[string] = []string{"bold"}
    internal var StepIndex int32
    internal var Rating float64 = 2.5

    protected override func Build() Blob -> Column{
        Gap: 8.0,
        ActionButton{
            Content: "Save",
            Variant: ButtonVariant.Primary,
            OnClick: () -> {
                ActionClicks++
            },
        },
        ActionButton{
            Content: "Saving",
            Loading: true,
            OnClick: () -> {
                ActionClicks += 100
            },
        },
        ToggleButton{
            Content: "Pin",
            Value: Toggled,
            OnChange: (next bool) -> {
                Toggled = next
            },
        },
        Checkbox{
            Label: "Select all",
            Value: Checked,
            Indeterminate: Indeterminate,
            OnChange: (next bool) -> {
                Checked = next
                Indeterminate = false
            },
        },
        ToggleSwitch{
            Label: "Dark mode",
            Value: SwitchOn,
            OnChange: (next bool) -> {
                SwitchOn = next
            },
        },
        RadioGroup{
            AccessibilityName: "Plan",
            Items: []RadioOption{
                RadioOption("a", "Starter"),
                RadioOption("b", "Disabled tier", nil, true),
                RadioOption("c", "Enterprise"),
            },
            SelectedId: RadioId,
            OnSelect: (id string) -> {
                RadioId = id
            },
        },
        ToggleGroup{
            AccessibilityName: "Range",
            Variant: ToggleGroupVariant.Segmented,
            Items: []ToggleOption{
                ToggleOption("day", "Day"),
                ToggleOption("week", "Week"),
                ToggleOption("month", "Month"),
            },
            SelectedId: SingleToggleId,
            OnSelect: (id string) -> {
                SingleToggleId = id
            },
        },
        ToggleGroup{
            AccessibilityName: "Format",
            Variant: ToggleGroupVariant.Chips,
            Multiple: true,
            Items: []ToggleOption{ToggleOption("bold", "Bold"), ToggleOption("italic", "Italic"),},
            SelectedIds: MultiToggleIds,
            OnSelectionChange: (ids IReadOnlyList[string]) -> {
                MultiToggleIds = ids
            },
        },
        Stepper{
            AccessibilityName: "Wizard",
            Steps: []string{"Details", "Review", "Confirm"},
            Value: StepIndex,
            OnChange: (idx int32) -> {
                StepIndex = idx
            },
        },
        RatingControl{
            AccessibilityName: "Score",
            Value: Rating,
            Step: 0.5,
            OnChange: (next float64) -> {
                Rating = next
            },
        },
    }
}

@Collection("GooWindow")
public open class Wave2WidgetTests {
    @Fact
    public func ActionButtonVariantsLoadingAndToggleButtonSemantics() {
        let primary = (ActionButton("Save", Callback.Empty, ButtonVariant.Primary).Build() as Button)!!
        Assert.Equal("primary", primary.Class)
        Assert.NotNull(primary.DefaultStyle)
        Assert.Null(primary.BackgroundColor)

        let danger = (
            ActionButton{Content: "Delete", Variant: ButtonVariant.Danger, Class: "extra"}.Build() as Button
        )!!
        Assert.Equal("danger extra", danger.Class)

        let cell = Wave2InteractiveCell()
        using let harness = TestHarness(cell)
        Assert.True(harness.Activate("Save"))
        Assert.Equal(1, cell.ActionClicks)

        let busy = harness.FindByName("Saving")
        Assert.NotNull(busy)
        Assert.True(busy!!.Busy == true)
        Assert.True(busy!!.Disabled)
        let _ = harness.Activate("Saving")
        Assert.Equal(1, cell.ActionClicks)

        let pin = harness.FindByName("Pin")
        Assert.NotNull(pin)
        Assert.Equal(AccessibilityChecked.False, pin!!.Checked)
        Assert.True(harness.Activate("Pin"))
        Assert.True(cell.Toggled)
        Assert.Equal(AccessibilityChecked.True, harness.FindByName("Pin")!!.Checked)
    }

    @Fact
    public func IconButtonDefaultsToGhostSquareAndOverridesThemeButtonMinWidth() {
        let customTheme = Theme{Button: Style{MinWidth: 96.0, Height: 36.0, Padding: Edges(0.0, 16.0)},}
        let icon = IconButton(Text("X"), "Close")
        let built = (icon.Build() as Button)!!
        Assert.Equal("ghost", built.Class)
        Assert.Equal(Length.Px(0.0), built.MinWidth)
        Assert.Equal(Length.Px(32.0), built.Width)
        Assert.Equal(Length.Px(32.0), built.Height)

        let customSize = (
            IconButton{
                Icon: Text("X"),
                AccessibilityName: "Large close",
                Active: true,
                Style: Style{Width: 48.0, Height: 48.0},
            }.Build() as Button
        )!!
        Assert.Equal("ghost selected", customSize.Class)
        Assert.Equal(Length.Px(48.0), customSize.Width)
        Assert.True(customSize.Accessibility?.Selected == true)

        let root = DelegateCell(() -> IconButton(Text("X"), "Dismiss"))
        using let harness = TestHarness(root, customTheme)
        let node = harness.FindByName("Dismiss")
        Assert.NotNull(node)
        Assert.Equal(AccessibilityRole.Button, node!!.Role)
    }

    @Fact
    public func CheckboxSupportsIndeterminateToggleAndCardClasses() {
        let cardCheck = (Checkbox{Label: "Pro", Value: true, Card: true}.Build() as Button)!!
        Assert.Equal("card selected", cardCheck.Class)

        let cell = Wave2InteractiveCell()
        using let harness = TestHarness(cell)
        let box = harness.FindByName("Select all")
        Assert.NotNull(box)
        Assert.Equal(AccessibilityRole.Checkbox, box!!.Role)
        Assert.Equal(AccessibilityChecked.Mixed, box!!.Checked)

        Assert.True(harness.Activate("Select all"))
        Assert.True(cell.Checked)
        Assert.False(cell.Indeterminate)
        Assert.Equal(AccessibilityChecked.True, harness.FindByName("Select all")!!.Checked)

        Assert.True(harness.Activate("Select all"))
        Assert.False(cell.Checked)
        Assert.Equal(AccessibilityChecked.False, harness.FindByName("Select all")!!.Checked)
    }

    @Fact
    public func ToggleSwitchTogglesAndRespectsDisabledState() {
        let cell = Wave2InteractiveCell()
        using let harness = TestHarness(cell)
        let toggle = harness.FindByName("Dark mode")
        Assert.NotNull(toggle)
        Assert.Equal(AccessibilityRole.Switch, toggle!!.Role)
        Assert.Equal(AccessibilityChecked.False, toggle!!.Checked)

        Assert.True(harness.Activate("Dark mode"))
        Assert.True(cell.SwitchOn)
        Assert.Equal(AccessibilityChecked.True, harness.FindByName("Dark mode")!!.Checked)

        var changes = 0
        let disabledCell = DelegateCell(
            () -> ToggleSwitch{
                Label: "Locked switch",
                Value: false,
                Disabled: true,
                OnChange: (_ bool) -> {
                    changes++
                },
            }
        )
        using let disabledHarness = TestHarness(disabledCell)
        let _ = disabledHarness.Activate("Locked switch")
        Assert.Equal(0, changes)
    }

    @Fact
    public func RadioButtonDoesNotUncheckAndRadioGroupRovesAcrossEnabledOptions() {
        var radioChanges = 0
        let checkedRadio = DelegateCell(
            () -> RadioButton{
                Label: "Already chosen",
                Value: true,
                OnChange: (_ bool) -> {
                    radioChanges++
                },
            }
        )
        using let radioHarness = TestHarness(checkedRadio)
        let _ = radioHarness.Activate("Already chosen")
        Assert.Equal(0, radioChanges)

        let cell = Wave2InteractiveCell()
        using let harness = TestHarness(cell)
        let starter = harness.FindByName("Starter")
        Assert.NotNull(starter)
        Assert.Equal(AccessibilityRole.Radio, starter!!.Role)
        Assert.Equal(AccessibilityChecked.True, starter!!.Checked)

        Assert.True(harness.Focus("Starter"))
        harness.PressKey(Key.Down)
        Assert.Equal("c", cell.RadioId)
        Assert.Equal(AccessibilityChecked.True, harness.FindByName("Enterprise")!!.Checked)

        harness.PressKey(Key.Home)
        Assert.Equal("a", cell.RadioId)
    }

    @Fact
    public func RadioGroupRejectsDuplicateOrEmptyIds() {
        let invalid = DelegateCell(
            () -> RadioGroup{Items: []RadioOption{RadioOption("dup", "One"), RadioOption("dup", "Two")},}
        )
        Assert.Throws[ArgumentException](
            () -> {
                using let _ = TestHarness(invalid)
            }
        )
    }

    @Fact
    public func ToggleGroupHandlesSingleArrowSelectionAndMultipleSetToggling() {
        let cell = Wave2InteractiveCell()
        using let harness = TestHarness(cell)

        Assert.True(harness.Focus("Day"))
        harness.PressKey(Key.Right)
        Assert.Equal("week", cell.SingleToggleId)
        Assert.Equal(AccessibilityChecked.True, harness.FindByName("Week")!!.Checked)

        Assert.True(harness.Activate("Italic"))
        Assert.Equal(2, cell.MultiToggleIds.Count)
        Assert.Equal("bold", cell.MultiToggleIds[0])
        Assert.Equal("italic", cell.MultiToggleIds[1])

        Assert.True(harness.Activate("Bold"))
        Assert.Equal(1, cell.MultiToggleIds.Count)
        Assert.Equal("italic", cell.MultiToggleIds[0])
    }

    @Fact
    public func StepperSupportsDisplayProgressBarAndInteractiveStepSelection() {
        let displayRoot = DelegateCell(
            () -> Stepper{AccessibilityName: "Checkout", Steps: []string{"Cart", "Shipping", "Done"}, Value: 1,}
        )
        using let displayHarness = TestHarness(displayRoot)
        let bar = displayHarness.FindByRole(AccessibilityRole.ProgressBar)
        Assert.NotNull(bar)
        Assert.Equal(1.0, bar!!.ValueNow)
        Assert.Equal("Shipping", bar!!.ValueText)

        let cell = Wave2InteractiveCell()
        using let harness = TestHarness(cell)
        Assert.True(harness.Activate("Confirm"))
        Assert.Equal(2, cell.StepIndex)
        Assert.True(harness.FindByName("Confirm")!!.Selected == true)
    }

    @Fact
    public func RatingControlSupportsSliderActionsKeyboardAndReadOnlyRejection() {
        let cell = Wave2InteractiveCell()
        using let harness = TestHarness(cell)
        let slider = harness.FindByName("Score")
        Assert.NotNull(slider)
        Assert.Equal(AccessibilityRole.Slider, slider!!.Role)
        Assert.Equal(2.5, slider!!.ValueNow)

        Assert.True(harness.PerformAction("Score", AccessibilityActionRequest(AccessibilityAction.Increment)))
        Assert.Equal(3.0, cell.Rating)
        Assert.True(harness.PerformAction("Score", AccessibilityActionRequest.SetValue("4.5")))
        Assert.Equal(4.5, cell.Rating)

        Assert.True(harness.Focus("Score"))
        harness.PressKey(Key.Left)
        Assert.Equal(4.0, cell.Rating)
        harness.PressKey(Key.End)
        Assert.Equal(5.0, cell.Rating)

        var changes = 0
        let readOnlyRoot = DelegateCell(
            () -> RatingControl{
                AccessibilityName: "Locked rating",
                Value: 3.0,
                ReadOnly: true,
                OnChange: (_ float64) -> {
                    changes++
                },
            }
        )
        using let readOnlyHarness = TestHarness(readOnlyRoot)
        Assert.False(
            readOnlyHarness.PerformAction("Locked rating", AccessibilityActionRequest(AccessibilityAction.Increment))
        )
        Assert.Equal(0, changes)
    }
}
