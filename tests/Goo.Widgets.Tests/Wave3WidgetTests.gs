package Goo.Widgets.Tests

import Goo
import Goo.Embedding
import Goo.Widgets
import System
import System.Collections.Generic
import Xunit

internal class Wave3InteractiveCell : Cell {
    internal var Name string = "Ada"
    internal var Committed string = ""
    internal var Submitted string = ""
    internal var Notes string = "Hello"
    internal var AreaSubmitted string = ""
    internal var AreaCanceled bool
    internal var Quantity float64 = 10.0
    internal var QuantityCommitted float64 = -1.0
    internal var Tokens IReadOnlyList[string] = []string{"alpha", "beta"}
    internal var SelectedListId string = ""
    internal var SliderValue float64 = 0.5
    internal var SliderCommitted float64 = -1.0

    protected override func Build() Blob -> Column{
        Gap: 8.0,
        TextField{
            Label: "Display name",
            Value: Name,
            Clearable: true,
            MaxLength: 8,
            OnChange: (next string) -> {
                Name = next
            },
            OnSubmit: (next string) -> {
                Submitted = next
            },
            OnCommit: (next string) -> {
                Committed = next
            },
        },
        TextField{Label: "Secret", Value: "hunter2", Password: true, RevealPassword: true,},
        TextArea{
            Label: "Notes",
            Value: Notes,
            SubmitOnEnter: true,
            OnChange: (next string) -> {
                Notes = next
            },
            OnSubmit: (next string) -> {
                AreaSubmitted = next
            },
            OnCancel: () -> {
                AreaCanceled = true
            },
        },
        NumberInput{
            Label: "Quantity",
            Value: Quantity,
            Minimum: 0.0,
            Maximum: 50.0,
            Step: 5.0,
            PageStep: 10.0,
            OnChange: (next float64) -> {
                Quantity = next
            },
            OnCommit: (next float64) -> {
                QuantityCommitted = next
            },
        },
        TokenInput{
            AccessibilityName: "Tags",
            Value: Tokens,
            Validate: (tag string) -> tag != "bad",
            Suggestions: []string{"gamma", "delta"},
            OnChange: (next IReadOnlyList[string]) -> {
                Tokens = next
            },
        },
        Slider{
            Label: "Volume",
            Value: SliderValue,
            Minimum: 0.0,
            Maximum: 1.0,
            Step: 0.1,
            ShowValue: true,
            OnChange: (next float64) -> {
                SliderValue = next
            },
            OnCommit: (next float64) -> {
                SliderCommitted = next
            },
        },
    }
}

@Collection("GooWindow")
public open class Wave3WidgetTests {
    @Fact
    public func FormFieldRendersLabelDescriptionErrorAlertAndAttachments() {
        let inputHandle = ElementHandle()
        let root = DelegateCell(
            () -> FormField{
                Label: "Email",
                Required: true,
                Description: "Used for alerts",
                Error: "Invalid email",
                LabelFor: inputHandle,
                Content: TextEntry{Handle: inputHandle, Accessibility: Accessibility{Name: "Email input"}},
            }
        )
        using let harness = TestHarness(root)
        Assert.NotNull(harness.FindByText("Email *"))
        Assert.NotNull(harness.FindByText("Used for alerts"))
        let alert = harness.FindByRole(AccessibilityRole.Alert)
        Assert.NotNull(alert)
        Assert.Equal("Invalid email", alert!!.Name)
        let entry = harness.FindByName("Email input")
        Assert.NotNull(entry)
        Assert.True(entry!!.Invalid == true)
        Assert.True(entry!!.Required == true)
    }

    @Fact
    public func TextFieldSupportsClearRevealMaxLengthAndCommit() {
        let cell = Wave3InteractiveCell()
        using let harness = TestHarness(cell)

        let nameEntry = harness.FindByName("Display name")
        Assert.NotNull(nameEntry)
        Assert.Equal(AccessibilityRole.TextInput, nameEntry!!.Role)

        Assert.True(harness.Activate("Clear"))
        Assert.Equal("", cell.Name)

        Assert.True(harness.Focus("Display name"))
        harness.TypeText("TooLongName")
        Assert.Equal("TooLongName", cell.Name)
        Assert.True(harness.FindByName("Display name")!!.Invalid == true)
        harness.PressKey(Key.Enter)
        Assert.Equal("TooLongName", cell.Submitted)
        Assert.Equal("TooLongName", cell.Committed)

        Assert.NotNull(harness.FindByName("Show password"))
        Assert.True(harness.Activate("Show password"))
        Assert.NotNull(harness.FindByName("Hide password"))
    }

    @Fact
    public func TextAreaSupportsSubmitOnEnterShiftEnterNewlineCancelAndExternalController() {
        let cell = Wave3InteractiveCell()
        using let harness = TestHarness(cell)

        Assert.True(harness.Focus("Notes"))
        harness.PressKey(Key.Enter)
        Assert.Equal("Hello", cell.AreaSubmitted)

        harness.PressKey(Key.Enter, KeyModifiers.Shift)
        Assert.Contains("\n", cell.Notes)

        harness.PressKey(Key.Escape)
        Assert.True(cell.AreaCanceled)

        let external = TextEditorController("Keep me")
        let externalRoot = DelegateCell(() -> TextArea{Label: "External", Controller: external})
        using let externalHarness = TestHarness(externalRoot)
        Assert.NotNull(externalHarness.FindByName("External"))
        externalHarness.Dispose()
        Assert.Equal("Keep me", external.Document.GetText())
        external.Dispose()
    }

    @Fact
    public func NumberInputSupportsSpinActionsKeyboardSteppingAndClamping() {
        let cell = Wave3InteractiveCell()
        using let harness = TestHarness(cell)

        let spin = harness.FindByName("Quantity")
        Assert.NotNull(spin)
        Assert.Equal(AccessibilityRole.SpinButton, spin!!.Role)
        Assert.Equal(10.0, spin!!.ValueNow)

        Assert.True(harness.Activate("Increase"))
        Assert.Equal(15.0, cell.Quantity)
        Assert.True(harness.Activate("Decrease"))
        Assert.Equal(10.0, cell.Quantity)

        Assert.True(harness.PerformAction("Quantity", AccessibilityActionRequest.SetValue("99")))
        Assert.Equal(50.0, cell.Quantity)
        Assert.Equal(50.0, cell.QuantityCommitted)

        Assert.True(harness.Focus("Quantity"))
        harness.PressKey(Key.PageDown)
        Assert.Equal(40.0, cell.Quantity)
    }

    @Fact
    public func TokenInputCommitsOnSeparatorAndRemovesViaButtonOrTwoStepBackspace() {
        let cell = Wave3InteractiveCell()
        using let harness = TestHarness(cell)

        let entry = harness.FindNode(n -> n.Role == AccessibilityRole.TextInput && n.Name == "Tags")
        Assert.NotNull(entry)
        Assert.True(
            AccessibilityHost.PerformAction(harness.Window, entry!!.Id, AccessibilityActionRequest(AccessibilityAction.Focus))
        )
        harness.Step()
        harness.TypeText("gamma,")
        Assert.Equal(3, cell.Tokens.Count)
        Assert.Equal("gamma", cell.Tokens[2])

        Assert.True(harness.Activate("Remove beta"))
        Assert.Equal(2, cell.Tokens.Count)
        Assert.Equal("alpha", cell.Tokens[0])
        Assert.Equal("gamma", cell.Tokens[1])

        let entry2 = harness.FindNode(n -> n.Role == AccessibilityRole.TextInput && n.Name == "Tags")
        Assert.NotNull(entry2)
        Assert.True(
            AccessibilityHost.PerformAction(
                harness.Window,
                entry2!!.Id,
                AccessibilityActionRequest(AccessibilityAction.Focus)
            )
        )
        harness.Step()
        harness.PressKey(Key.Backspace)
        Assert.Equal(2, cell.Tokens.Count)
        harness.PressKey(Key.Backspace)
        Assert.Equal(1, cell.Tokens.Count)
        Assert.Equal("alpha", cell.Tokens[0])
    }

    @Fact
    public func SearchListFiltersVirtualRowsSelectsItemsAndRejectsDuplicateIds() {
        var selected = ""
        let items = []SelectionItem{
            SelectionItem("ts", "TypeScript", "Typed JS"),
            SelectionItem("gs", "G#", "Systems and UI"),
            SelectionItem("fs", "F#", "Functional .NET"),
        }
        let root = DelegateCell(
            () -> SearchList{
                AccessibilityName: "Languages",
                Items: items,
                SelectedId: selected,
                OnSelect: (id string) -> {
                    selected = id
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()
        Assert.NotNull(harness.FindByName("G#"))
        Assert.True(harness.Activate("G#"))
        Assert.Equal("gs", selected)

        Assert.True(harness.Focus("Search"))
        harness.TypeText("Functional")
        harness.Step()
        Assert.NotNull(harness.FindByName("F#"))
        Assert.Null(harness.FindByName("TypeScript"))

        harness.TypeText("zzzzzz")
        harness.Step()
        Assert.NotNull(harness.FindByText("No matches"))

        let dupRoot = DelegateCell(
            () -> SearchList{Items: []SelectionItem{SelectionItem("dup", "A"), SelectionItem("dup", "B")}}
        )
        Assert.Throws[ArgumentException](
            () -> {
                using let _ = TestHarness(dupRoot)
            }
        )
    }

    @Fact
    public func SliderSupportsActionsKeyboardQuantizationAndRangeValidation() {
        let cell = Wave3InteractiveCell()
        using let harness = TestHarness(cell)

        let slider = harness.FindByName("Volume")
        Assert.NotNull(slider)
        Assert.Equal(AccessibilityRole.Slider, slider!!.Role)
        Assert.Equal(0.5, slider!!.ValueNow)

        Assert.True(harness.PerformAction("Volume", AccessibilityActionRequest(AccessibilityAction.Increment)))
        Assert.Equal(0.6, cell.SliderValue, 4)
        Assert.Equal(0.6, cell.SliderCommitted, 4)

        Assert.True(harness.PerformAction("Volume", AccessibilityActionRequest.SetValue("0.26")))
        Assert.Equal(0.3, cell.SliderValue, 4)

        Assert.True(harness.Focus("Volume"))
        harness.PressKey(Key.Home)
        Assert.Equal(0.0, cell.SliderValue, 4)
        harness.PressKey(Key.End)
        Assert.Equal(1.0, cell.SliderValue, 4)

        let badSlider = DelegateCell(() -> Slider{Value: 0.5, Minimum: 2.0, Maximum: 1.0})
        Assert.Throws[ArgumentOutOfRangeException](
            () -> {
                using let _ = TestHarness(badSlider)
            }
        )
    }

    @Fact
    public func TextFieldPeekPasswordAndSliderShowTicksWork() {
        var stepped = 25.0
        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                TextField{Label: "Secret", Value: "hunter2", Password: true, PeekPassword: true},
                Slider{
                    Label: "Stepped",
                    Value: stepped,
                    Minimum: 0.0,
                    Maximum: 100.0,
                    Step: 25.0,
                    ShowTicks: true,
                    OnChange: (next float64) -> {
                        stepped = next
                    },
                },
            }
        )
        using let harness = TestHarness(root)
        harness.Step()

        Assert.NotNull(harness.FindByName("Hold to peek password"))
        Assert.True(harness.PerformAction("Stepped", AccessibilityActionRequest(AccessibilityAction.Increment)))
        Assert.Equal(50.0, stepped, 4)
        Assert.True(harness.PerformAction("Stepped", AccessibilityActionRequest.SetValue("63")))
        Assert.Equal(75.0, stepped, 4)
    }
}
