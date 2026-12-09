package Goo.Widgets.Gallery

import CultureInfo = System.Globalization.CultureInfo
import Goo
import Goo.Widgets
import System
import System.Collections.Generic

internal class ActionsChoicesPageCell : Cell[GalleryContext] {
    private var buttonsLoading bool = false
    private var iconActive bool = true
    private var toggleBold bool = true
    private var toggleItalic bool = false
    private var notifyEnabled bool = true
    private var mixedState bool = true
    private var mixedValue bool = false
    private var cardEnabled bool = true
    private var autoSave bool = true
    private var hardwareAccel bool = false
    private var soloRadio bool = true
    private var channelId string = "stable"
    private var layoutId string = "split"
    private var viewModeId string = "grid"
    private var formatIds IReadOnlyList[string] = []string{"bold", "code"}
    private var stepIndex int32 = 1
    private var halfRating float64 = 3.5
    private var wholeRating float64 = 4.0

    shared {
        private let plusPath VectorPath = VectorPath.Parse("M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z", 24.0, 24.0)
        private let starPath VectorPath = VectorPath.Parse(
            "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
            24.0,
            24.0
        )
        private let editPath VectorPath = VectorPath.Parse(
            "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
            24.0,
            24.0
        )
        private let trashPath VectorPath = VectorPath.Parse(
            "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
            24.0,
            24.0
        )
        private let stepLabels[]string = []string{"Details", "Workspace", "Review", "Publish"}
    }

    public init() { }

    private func iconShape(path VectorPath) Shape -> Shape{
        Path: path,
        Width: 16.0,
        Height: 16.0,
        Fit: ContentFit.Contain,
        Fill: Paint.CurrentColor,
        Accessibility: Accessibility{Hidden: true},
    }

    protected override func Build() Blob {
        let actionButtonsSection = Props.Section(
            "ActionButton",
            "All seven button variants with live loading, disabled, and density controls.",
            Column{
                Gap: 12.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 10.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    ActionButton{
                        Content: "Default",
                        Variant: ButtonVariant.Default,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("ActionButton", "Activated Default variant.", Tone.Neutral),
                    },
                    ActionButton{
                        Content: "Primary",
                        Variant: ButtonVariant.Primary,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("ActionButton", "Activated Primary variant.", Tone.Info),
                    },
                    ActionButton{
                        Content: "Outline",
                        Variant: ButtonVariant.Outline,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("ActionButton", "Activated Outline variant.", Tone.Neutral),
                    },
                    ActionButton{
                        Content: "Ghost",
                        Variant: ButtonVariant.Ghost,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("ActionButton", "Activated Ghost variant.", Tone.Neutral),
                    },
                    ActionButton{
                        Content: "Subtle",
                        Variant: ButtonVariant.Subtle,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("ActionButton", "Activated Subtle variant.", Tone.Neutral),
                    },
                    ActionButton{
                        Content: "Link",
                        Variant: ButtonVariant.Link,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("ActionButton", "Activated Link variant.", Tone.Info),
                    },
                    ActionButton{
                        Content: "Danger",
                        Variant: ButtonVariant.Danger,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("ActionButton", "Activated Danger variant.", Tone.Danger),
                    },
                    ActionButton{
                        Content: "Disabled",
                        Variant: ButtonVariant.Default,
                        Density: Props.Density,
                        Disabled: true,
                    },
                },
                ToggleSwitch{
                    Value: buttonsLoading,
                    Label: "Loading state",
                    Description: "Shows spinners and suspends activation on ActionButton and IconButton.",
                    Density: Props.Density,
                    OnChange: (next bool) -> {
                        buttonsLoading = next
                        Rebuild()
                    },
                },
            }
        )

        let iconAndToggleSection = Props.Section(
            "IconButton & ToggleButton",
            "Square vector icon buttons across variants and stateful toggle buttons.",
            Column{
                Gap: 14.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 10.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    IconButton{
                        Icon: iconShape(plusPath),
                        AccessibilityName: "Add item",
                        Variant: ButtonVariant.Primary,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("IconButton", "Add clicked.", Tone.Info),
                    },
                    IconButton{
                        Icon: iconShape(starPath),
                        AccessibilityName: "Favorite",
                        Variant: ButtonVariant.Default,
                        Density: Props.Density,
                        Active: iconActive,
                        Loading: buttonsLoading,
                        OnClick: () -> {
                            iconActive = !iconActive
                            Rebuild()
                        },
                    },
                    IconButton{
                        Icon: iconShape(editPath),
                        AccessibilityName: "Edit",
                        Variant: ButtonVariant.Outline,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("IconButton", "Edit clicked.", Tone.Neutral),
                    },
                    IconButton{
                        Icon: iconShape(editPath),
                        AccessibilityName: "Quick edit",
                        Variant: ButtonVariant.Ghost,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("IconButton", "Ghost edit clicked.", Tone.Neutral),
                    },
                    IconButton{
                        Icon: iconShape(trashPath),
                        AccessibilityName: "Delete",
                        Variant: ButtonVariant.Danger,
                        Density: Props.Density,
                        Loading: buttonsLoading,
                        OnClick: () -> Props.PushToast("IconButton", "Delete clicked.", Tone.Danger),
                    },
                    Text{Content: iconActive ? "Favorite: active" : "Favorite: off", Opacity: 0.75},
                },
                Row{
                    Gap: 10.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    ToggleButton{
                        Content: "Bold",
                        Value: toggleBold,
                        Variant: ButtonVariant.Outline,
                        Density: Props.Density,
                        OnChange: (next bool) -> {
                            toggleBold = next
                            Rebuild()
                        },
                    },
                    ToggleButton{
                        Content: "Italic",
                        Value: toggleItalic,
                        Variant: ButtonVariant.Default,
                        Density: Props.Density,
                        OnChange: (next bool) -> {
                            toggleItalic = next
                            Rebuild()
                        },
                    },
                    Text{Content: "Pressed: Bold=${toggleBold}, Italic=${toggleItalic}", Opacity: 0.75,},
                },
            }
        )

        let checkboxAndSwitchSection = Props.Section(
            "Checkbox & ToggleSwitch",
            "Standard, indeterminate, card, and disabled checkboxes paired with switches.",
            Row{
                Gap: 24.0,
                FlexWrap: FlexWrap.Wrap,
                Width: Length.Percent(100.0),
                Column{
                    Gap: 10.0,
                    FlexGrow: 1.0,
                    FlexBasis: 280.0,
                    MinWidth: 240.0,
                    Checkbox{
                        Value: notifyEnabled,
                        Label: "Release notifications",
                        Density: Props.Density,
                        OnChange: (next bool) -> {
                            notifyEnabled = next
                            Rebuild()
                        },
                    },
                    Row{
                        Gap: 10.0,
                        AlignItems: AlignItems.Center,
                        FlexWrap: FlexWrap.Wrap,
                        Checkbox{
                            Value: mixedValue,
                            Indeterminate: mixedState,
                            Label: "Select all modules",
                            Density: Props.Density,
                            OnChange: (next bool) -> {
                                mixedState = false
                                mixedValue = next
                                Rebuild()
                            },
                        },
                        ActionButton{
                            Content: "Set mixed",
                            Variant: ButtonVariant.Ghost,
                            Density: Density.Compact,
                            OnClick: () -> {
                                mixedState = true
                                Rebuild()
                            },
                        },
                    },
                    Checkbox{
                        Value: cardEnabled,
                        Card: true,
                        Label: "Enable GPU compositing",
                        Description: "Render vector shapes and text through Vulkan.",
                        Density: Props.Density,
                        OnChange: (next bool) -> {
                            cardEnabled = next
                            Rebuild()
                        },
                    },
                    Checkbox{Value: true, Label: "Locked policy setting", Disabled: true, Density: Props.Density,},
                },
                Column{
                    Gap: 12.0,
                    FlexGrow: 1.0,
                    FlexBasis: 280.0,
                    MinWidth: 240.0,
                    ToggleSwitch{
                        Value: autoSave,
                        Label: "Auto-save drafts",
                        Description: "Persist workspace edits every 30 seconds.",
                        Density: Props.Density,
                        OnChange: (next bool) -> {
                            autoSave = next
                            Rebuild()
                        },
                    },
                    ToggleSwitch{
                        Value: hardwareAccel,
                        Label: "Prefer discrete GPU",
                        Description: "Choose dedicated graphics adapter when available.",
                        Density: Props.Density,
                        OnChange: (next bool) -> {
                            hardwareAccel = next
                            Rebuild()
                        },
                    },
                    ToggleSwitch{
                        Value: false,
                        Label: "Offline sync (disabled)",
                        Disabled: true,
                        Density: Props.Density,
                    },
                },
            }
        )

        let radioSection = Props.Section(
            "RadioButton & RadioGroup",
            "Standalone radio buttons plus horizontal and vertical roving-focus groups.",
            Column{
                Gap: 14.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 16.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    RadioButton{
                        Value: soloRadio,
                        Label: "Local workspace",
                        Density: Props.Density,
                        OnChange: (_ bool) -> {
                            soloRadio = true
                            Rebuild()
                        },
                    },
                    RadioButton{
                        Value: !soloRadio,
                        Label: "Remote host",
                        Density: Props.Density,
                        OnChange: (_ bool) -> {
                            soloRadio = false
                            Rebuild()
                        },
                    },
                    Text{Content: soloRadio ? "Mode: Local" : "Mode: Remote", Opacity: 0.75},
                },
                Column{
                    Gap: 6.0,
                    Text{Content: "Horizontal group (selected: ${channelId})", FontWeight: 600},
                    RadioGroup{
                        Orientation: AccessibilityOrientation.Horizontal,
                        Density: Props.Density,
                        AccessibilityName: "Release channel",
                        SelectedId: channelId,
                        Items: []RadioOption{
                            RadioOption("stable", "Stable"),
                            RadioOption("beta", "Beta"),
                            RadioOption("nightly", "Nightly"),
                        },
                        OnSelect: (id string) -> {
                            channelId = id
                            Rebuild()
                        },
                    },
                },
                Column{
                    Gap: 6.0,
                    Text{Content: "Vertical group (selected: ${layoutId})", FontWeight: 600},
                    RadioGroup{
                        Orientation: AccessibilityOrientation.Vertical,
                        Card: true,
                        Density: Props.Density,
                        AccessibilityName: "Editor layout",
                        SelectedId: layoutId,
                        Items: []RadioOption{
                            RadioOption("split", "Split view", "Editor alongside live preview."),
                            RadioOption("focus", "Focus view", "Full-width canvas with hidden panels."),
                            RadioOption("tabs", "Tabbed view", "Switch views from the top bar."),
                        },
                        OnSelect: (id string) -> {
                            layoutId = id
                            Rebuild()
                        },
                    },
                },
            }
        )

        let selectedFormats = formatIds.Count > 0 ? String.Join(", ", formatIds) : "None"
        let toggleGroupSection = Props.Section(
            "ToggleGroup",
            "Single-select segmented control and multi-select toolbar toggle group.",
            Column{
                Gap: 14.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 12.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    ToggleGroup{
                        Variant: ToggleGroupVariant.Segmented,
                        Density: Props.Density,
                        AccessibilityName: "View layout",
                        SelectedId: viewModeId,
                        Items: []ToggleOption{
                            ToggleOption("list", "List"),
                            ToggleOption("grid", "Grid"),
                            ToggleOption("board", "Board"),
                        },
                        OnSelect: (id string) -> {
                            viewModeId = id
                            Rebuild()
                        },
                    },
                    Text{Content: "Selected: ${viewModeId}", Opacity: 0.75},
                },
                Row{
                    Gap: 12.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    ToggleGroup{
                        Variant: ToggleGroupVariant.Toolbar,
                        Multiple: true,
                        Density: Props.Density,
                        AccessibilityName: "Text formatting",
                        SelectedIds: formatIds,
                        Items: []ToggleOption{
                            ToggleOption("bold", "Bold"),
                            ToggleOption("italic", "Italic"),
                            ToggleOption("underline", "Underline"),
                            ToggleOption("code", "Code"),
                        },
                        OnSelectionChange: (ids IReadOnlyList[string]) -> {
                            formatIds = ids
                            Rebuild()
                        },
                    },
                    Text{Content: "Active: ${selectedFormats}", Opacity: 0.75},
                },
            }
        )

        let stepperSection = Props.Section(
            "Stepper",
            "Interactive step selector paired with Back and Next navigation.",
            Column{
                Gap: 12.0,
                Width: Length.Percent(100.0),
                Stepper{
                    Steps: stepLabels,
                    Value: stepIndex,
                    Density: Props.Density,
                    Tone: Tone.Info,
                    AccessibilityName: "Release workflow",
                    OnChange: (next int32) -> {
                        stepIndex = next
                        Rebuild()
                    },
                },
                Row{
                    Gap: 10.0,
                    AlignItems: AlignItems.Center,
                    ActionButton{
                        Content: "Back",
                        Variant: ButtonVariant.Outline,
                        Density: Props.Density,
                        Disabled: stepIndex <= 0,
                        OnClick: () -> {
                            stepIndex = Math.Max(0, stepIndex - 1)
                            Rebuild()
                        },
                    },
                    ActionButton{
                        Content: "Next",
                        Variant: ButtonVariant.Primary,
                        Density: Props.Density,
                        Disabled: stepIndex >= stepLabels.Length - 1,
                        OnClick: () -> {
                            stepIndex = Math.Min(stepLabels.Length - 1, stepIndex + 1)
                            Rebuild()
                        },
                    },
                    Text{
                        Content: "Step ${stepIndex + 1} of ${stepLabels.Length}: ${stepLabels[stepIndex]}",
                        Opacity: 0.75,
                    },
                },
            }
        )

        let halfText = halfRating.ToString("0.0", CultureInfo.InvariantCulture)
        let wholeText = wholeRating.ToString("0", CultureInfo.InvariantCulture)
        let ratingSection = Props.Section(
            "RatingControl",
            "Half-star and whole-star interactive ratings with numeric readouts.",
            Row{
                Gap: 28.0,
                FlexWrap: FlexWrap.Wrap,
                AlignItems: AlignItems.Center,
                Column{
                    Gap: 6.0,
                    Text{Content: "Half-star: ${halfText} / 5.0", FontWeight: 600,},
                    RatingControl{
                        Value: halfRating,
                        Maximum: 5,
                        Step: 0.5,
                        Density: Props.Density,
                        AccessibilityName: "Half-star rating",
                        OnChange: (next float64) -> {
                            halfRating = next
                            Rebuild()
                        },
                    },
                },
                Column{
                    Gap: 6.0,
                    Text{Content: "Whole-star: ${wholeText} / 5", FontWeight: 600,},
                    RatingControl{
                        Value: wholeRating,
                        Maximum: 5,
                        Step: 1.0,
                        Density: Props.Density,
                        AccessibilityName: "Whole-star rating",
                        OnChange: (next float64) -> {
                            wholeRating = next
                            Rebuild()
                        },
                    },
                },
            }
        )

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            actionButtonsSection,
            iconAndToggleSection,
            checkboxAndSwitchSection,
            radioSection,
            toggleGroupSection,
            stepperSection,
            ratingSection,
        }
    }
}

internal class TextInputsPageCell : Cell[GalleryContext] {
    private let entryHandle ElementHandle = ElementHandle()
    private var handleValue string = "alex.rivera"
    private var showValidationError bool = false
    private var clearableValue string = "Goo Widgets"
    private var passwordValue string = "vulkan-secret"
    private var peekPasswordValue string = "hold-to-reveal"
    private var limitedValue string = "Declarative UI"
    private var notesValue string = "Renderer frame budget: 8 ms\nWayland fractional scaling ready"
    private var lastSubmittedNote string = ""
    private var opacityValue float64 = 42.5
    private var tokenValues IReadOnlyList[string] = []string{"goo", "gsharp"}
    private var selectedItemId string? = "vulkan"
    private var sliderPercent float64 = 65.0
    private var steppedSlider float64 = 50.0
    private var verticalLevel float64 = 40.0

    shared {
        private let tagSuggestions[]string = []string{"goo", "gsharp", "vulkan", "wayland", "dotnet", "widgets"}
        private let searchItems[]SelectionItem = []SelectionItem{
            SelectionItem("vulkan", "Vulkan Renderer", "GPU vector and glyph pipeline"),
            SelectionItem("wayland", "Wayland Shell", "Native Linux surface backend"),
            SelectionItem("win32", "Win32 Host", "Direct desktop window integration"),
            SelectionItem("a11y", "Accessibility Tree", "AT-SPI and UIA semantics"),
            SelectionItem("flexbox", "Flexbox Layout", "Intrinsic and percentage sizing"),
            SelectionItem("text", "Text Shaping", "HarfBuzz and variable fonts"),
            SelectionItem("motion", "Spring Motion", "Interrupted physics animations"),
            SelectionItem("portal", "Anchored Portals", "Popovers, tooltips, and menus"),
            SelectionItem("virtual", "Virtual Lists", "Constant-memory scroll windows"),
            SelectionItem("theme", "Token Themes", "Light, dark, and high contrast"),
        }
    }

    public init() { }

    private func countLines(text string) int32 {
        if text.Length == 0 {
            return 0
        }
        var lines int32 = 1
        for i in 0 ... text.Length {
            if text[i] == '\n' {
                lines++
            }
        }
        return lines
    }

    private func selectedItemLabel() string {
        if let selected = selectedItemId {
            for item in searchItems {
                if item.Id == selected {
                    return item.Label ?? selected
                }
            }
            return selected
        }
        return "None"
    }

    protected override func Build() Blob {
        let formFieldSection = Props.Section(
            "FormField",
            "Shared label, required indicator, description, and toggleable error chrome around a core TextEntry.",
            Column{
                Gap: 12.0,
                Width: Length.Percent(100.0),
                FormField{
                    Label: "Workspace handle",
                    Description: "Shown in shared links and activity logs.",
                    Required: true,
                    LabelFor: entryHandle,
                    Error: showValidationError ? "Handle must contain only lowercase letters and dots." : nil,
                    Content: TextEntry{
                        Handle: entryHandle,
                        Value: handleValue,
                        Placeholder: "Enter handle",
                        Width: Length.Percent(100.0),
                        Height: 34.0,
                        Padding: Edges(0.0, 10.0),
                        BorderWidth: 1.0,
                        BorderRadius: 6.0,
                        BorderColor: showValidationError ? Color.Hex(0xDC2626) : Color.Rgba(128, 138, 156, 140),
                        OnChange: (next string) -> {
                            handleValue = next
                            Rebuild()
                        },
                    },
                },
                Row{
                    Gap: 12.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    ToggleSwitch{
                        Value: showValidationError,
                        Label: "Show validation error",
                        Density: Props.Density,
                        OnChange: (next bool) -> {
                            showValidationError = next
                            Rebuild()
                        },
                    },
                    Text{Content: "Current value: \"${handleValue}\"", Opacity: 0.75},
                },
            }
        )

        let textFieldSection = Props.Section(
            "TextField",
            "Clearable input, masked password reveal, and soft character limit counter.",
            Column{
                Gap: 12.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 14.0,
                    FlexWrap: FlexWrap.Wrap,
                    Width: Length.Percent(100.0),
                    Container{
                        FlexGrow: 1.0,
                        FlexBasis: 220.0,
                        MinWidth: 200.0,
                        TextField{
                            Label: "Clearable",
                            Value: clearableValue,
                            Placeholder: "Type to enable clear...",
                            Clearable: true,
                            Density: Props.Density,
                            OnChange: (next string) -> {
                                clearableValue = next
                                Rebuild()
                            },
                        },
                    },
                    Container{
                        FlexGrow: 1.0,
                        FlexBasis: 220.0,
                        MinWidth: 200.0,
                        TextField{
                            Label: "Password (toggle)",
                            Value: passwordValue,
                            Placeholder: "Enter secret...",
                            Password: true,
                            RevealPassword: true,
                            Density: Props.Density,
                            OnChange: (next string) -> {
                                passwordValue = next
                                Rebuild()
                            },
                        },
                    },
                    Container{
                        FlexGrow: 1.0,
                        FlexBasis: 220.0,
                        MinWidth: 200.0,
                        TextField{
                            Label: "Password (hold to peek)",
                            Value: peekPasswordValue,
                            Placeholder: "Hold eye to peek...",
                            Password: true,
                            PeekPassword: true,
                            Density: Props.Density,
                            OnChange: (next string) -> {
                                peekPasswordValue = next
                                Rebuild()
                            },
                        },
                    },
                    Container{
                        FlexGrow: 1.0,
                        FlexBasis: 220.0,
                        MinWidth: 200.0,
                        TextField{
                            Label: "Max length (24)",
                            Value: limitedValue,
                            Placeholder: "Short tagline...",
                            MaxLength: 24,
                            Density: Props.Density,
                            OnChange: (next string) -> {
                                limitedValue = next
                                Rebuild()
                            },
                        },
                    },
                },
                Text{
                    Content: "Values: clearable=\"${clearableValue}\" | tagline=\"${limitedValue}\" (${limitedValue.Length}/24)",
                    Opacity: 0.75,
                },
            }
        )

        let lineCount = countLines(notesValue)
        let textAreaSection = Props.Section(
            "TextArea",
            "Multiline editor with character counter and Enter submission (Shift+Enter for newline).",
            Column{
                Gap: 10.0,
                Width: Length.Percent(100.0),
                TextArea{
                    Label: "Release notes",
                    Description: "Press Enter to submit, or Shift+Enter to insert a line break.",
                    Value: notesValue,
                    Placeholder: "Write release notes...",
                    MinimumRows: 3,
                    MaximumRows: 6,
                    MaxLength: 180,
                    SubmitOnEnter: true,
                    OnChange: (next string) -> {
                        notesValue = next
                        Rebuild()
                    },
                    OnSubmit: (text string) -> {
                        lastSubmittedNote = text
                        Props.PushToast("Notes submitted", "${text.Length} characters captured.", Tone.Success)
                        Rebuild()
                    },
                },
                Text{
                    Content: lastSubmittedNote.Length > 0
                    ? "Lines: ${lineCount} | Chars: ${notesValue.Length} | Last submit: ${lastSubmittedNote.Length} chars"
                    : "Lines: ${lineCount} | Chars: ${notesValue.Length}",
                    Opacity: 0.75,
                },
            }
        )

        let opacityText = opacityValue.ToString("0.0", CultureInfo.InvariantCulture)
        let tokenSummary = tokenValues.Count > 0 ? String.Join(", ", tokenValues) : "None"
        let numberAndTokensSection = Props.Section(
            "NumberInput & TokenInput",
            "Scrubbable numeric spin input and fuzzy-suggested tag token input.",
            Row{
                Gap: 18.0,
                FlexWrap: FlexWrap.Wrap,
                Width: Length.Percent(100.0),
                Column{
                    Gap: 8.0,
                    FlexGrow: 1.0,
                    FlexBasis: 240.0,
                    MinWidth: 220.0,
                    NumberInput{
                        Label: "Opacity",
                        Description: "Drag the X label horizontally or use spin buttons.",
                        ScrubLabel: "X",
                        ShowSpinButtons: true,
                        Value: opacityValue,
                        Minimum: 0.0,
                        Maximum: 100.0,
                        Step: 0.5,
                        Density: Props.Density,
                        OnChange: (next float64) -> {
                            opacityValue = next
                            Rebuild()
                        },
                    },
                    Text{Content: "Numeric value: ${opacityText}", Opacity: 0.75,},
                },
                Column{
                    Gap: 8.0,
                    FlexGrow: 1.0,
                    FlexBasis: 300.0,
                    MinWidth: 260.0,
                    TokenInput{
                        Label: "Keywords",
                        Description: "Type and press Enter or comma, or choose a fuzzy suggestion.",
                        Placeholder: "Add tag...",
                        Value: tokenValues,
                        Suggestions: tagSuggestions,
                        Density: Props.Density,
                        OnChange: (next IReadOnlyList[string]) -> {
                            tokenValues = next
                            Rebuild()
                        },
                    },
                    Text{Content: "Tokens: ${tokenSummary}", Opacity: 0.75,},
                },
            }
        )

        let searchAndSliderSection = Props.Section(
            "SearchList & Slider",
            "Virtualized fuzzy searchable list alongside horizontal and vertical sliders.",
            Row{
                Gap: 20.0,
                FlexWrap: FlexWrap.Wrap,
                Width: Length.Percent(100.0),
                Column{
                    Gap: 8.0,
                    FlexGrow: 1.0,
                    FlexBasis: 300.0,
                    MinWidth: 260.0,
                    SearchList{
                        Items: searchItems,
                        SelectedId: selectedItemId,
                        Placeholder: "Filter subsystems...",
                        Density: Props.Density,
                        AccessibilityName: "Subsystems",
                        OnSelect: (id string) -> {
                            selectedItemId = id
                            Rebuild()
                        },
                        Style: Style{Height: 190.0},
                    },
                    Text{Content: "Selected: ${selectedItemLabel()}", Opacity: 0.75},
                },
                Column{
                    Gap: 16.0,
                    FlexGrow: 1.0,
                    FlexBasis: 260.0,
                    MinWidth: 220.0,
                    Slider{
                        Label: "Output gain",
                        Value: sliderPercent,
                        Minimum: 0.0,
                        Maximum: 100.0,
                        Step: 1.0,
                        ShowValue: true,
                        Density: Props.Density,
                        FormatValue: (v float64) -> "${int32(Math.Round(v))}%",
                        OnChange: (next float64) -> {
                            sliderPercent = next
                            Rebuild()
                        },
                    },
                    Slider{
                        Label: "Discrete steps (Step: 25)",
                        Value: steppedSlider,
                        Minimum: 0.0,
                        Maximum: 100.0,
                        Step: 25.0,
                        ShowTicks: true,
                        ShowValue: true,
                        Density: Props.Density,
                        FormatValue: (v float64) -> "${int32(Math.Round(v))}%",
                        OnChange: (next float64) -> {
                            steppedSlider = next
                            Rebuild()
                        },
                    },
                    Row{
                        Gap: 16.0,
                        AlignItems: AlignItems.Center,
                        Slider{
                            Orientation: AccessibilityOrientation.Vertical,
                            Value: verticalLevel,
                            Minimum: 0.0,
                            Maximum: 100.0,
                            Step: 1.0,
                            Density: Props.Density,
                            AccessibilityName: "Vertical level",
                            OnChange: (next float64) -> {
                                verticalLevel = next
                                Rebuild()
                            },
                            Style: Style{Height: 120.0},
                        },
                        Column{
                            Gap: 4.0,
                            Text{Content: "Vertical slider", FontWeight: 600},
                            Text{Content: "Level: ${int32(Math.Round(verticalLevel))}%", Opacity: 0.75},
                        },
                    },
                },
            }
        )

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            formFieldSection,
            textFieldSection,
            textAreaSection,
            numberAndTokensSection,
            searchAndSliderSection,
        }
    }
}
