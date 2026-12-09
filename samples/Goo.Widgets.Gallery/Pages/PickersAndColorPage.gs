package Goo.Widgets.Gallery

import CultureInfo = System.Globalization.CultureInfo
import Goo
import Goo.Widgets
import System
import System.Collections.Generic

internal class PickersAndColorPageCell : Cell[GalleryContext] {
    private var singleRegionId string? = "us-west"
    private var multiFeatureIds IReadOnlyList[string] = []string{"vulkan", "a11y"}
    private let customItems List[SelectionItem] = List[SelectionItem]()
    private var freeTextId string? = "design"
    private var calendarDate DateOnly? = DateOnly(2026, 6, 15)
    private var pickedDate DateOnly? = DateOnly(2026, 6, 15)
    private var invalidDateDraft string?
    private var time24 TimeOnly? = TimeOnly(14, 30)
    private var time12 TimeOnly? = TimeOnly(9, 15)
    private var pickedColor Color = Color.Rgba(76, 141, 255, 230)
    private var compactColor Color = Color.Hex(0x10B981)
    private var colorMode ColorMode = ColorMode.Oklch

    shared {
        private let regionItems[]SelectionItem = []SelectionItem{
            SelectionItem("us-west", "US West", "Oregon"),
            SelectionItem("us-east", "US East", "Virginia"),
            SelectionItem("eu-central", "EU Central", "Frankfurt"),
            SelectionItem("ap-northeast", "AP Northeast", "Tokyo"),
            SelectionItem("sa-east", "SA East", "Sao Paulo"),
        }
        private let featureItems[]SelectionItem = []SelectionItem{
            SelectionItem("vulkan", "Vulkan Backend"),
            SelectionItem("wayland", "Wayland Native"),
            SelectionItem("a11y", "Accessibility"),
            SelectionItem("rtl", "RTL Layout"),
            SelectionItem("virtual", "Virtualization"),
        }
    }

    public init() {
        customItems.Add(SelectionItem("design", "Design"))
        customItems.Add(SelectionItem("runtime", "Runtime"))
        customItems.Add(SelectionItem("widgets", "Widgets"))
    }

    private func addCustomOption(rawText string) {
        let trimmed = rawText.Trim()
        if trimmed.Length == 0 {
            return
        }
        for i in 0 ... customItems.Count {
            if String.Equals(customItems[i].Label ?? customItems[i].Id, trimmed, StringComparison.OrdinalIgnoreCase) {
                freeTextId = customItems[i].Id
                Rebuild()
                return
            }
        }
        let id = "custom-${customItems.Count + 1}"
        customItems.Add(SelectionItem(id, trimmed, "Custom"))
        freeTextId = id
        Props.PushToast("Option created", "Added \"${trimmed}\" to ComboBox.", Tone.Success)
        Rebuild()
    }

    private func formatRgbaHex(color Color) string {
        let r = color.R.ToString("X2", CultureInfo.InvariantCulture)
        let g = color.G.ToString("X2", CultureInfo.InvariantCulture)
        let b = color.B.ToString("X2", CultureInfo.InvariantCulture)
        let a = color.A.ToString("X2", CultureInfo.InvariantCulture)
        return "#${r}${g}${b}${a}"
    }

    private func contrastForeground(color Color) Color {
        let luma = int32(color.R) * 299 + int32(color.G) * 587 + int32(color.B) * 114
        return luma >= 128000 ? Color.Hex(0x0B0D12) : Color.Hex(0xFFFFFF)
    }

    private func formatDate(value DateOnly?) string {
        if let d = value {
            return d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)
        }
        return "None"
    }

    private func formatTime24(value TimeOnly?) string {
        if let t = value {
            return t.ToString("HH:mm", CultureInfo.InvariantCulture)
        }
        return "None"
    }

    private func formatTime12(value TimeOnly?) string {
        if let t = value {
            return t.ToString("hh:mm tt", CultureInfo.InvariantCulture)
        }
        return "None"
    }

    protected override func Build() Blob {
        let singleSummary = singleRegionId ?? "None"
        let multiSummary = multiFeatureIds.Count > 0 ? String.Join(", ", multiFeatureIds) : "None"
        let comboSection = Props.Section(
            "ComboBox",
            "Searchable single-select, multi-select checkboxes, and free-text item creation.",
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
                        ComboBox{
                            Label: "Single searchable",
                            Placeholder: "Select region...",
                            Searchable: true,
                            Clearable: true,
                            Density: Props.Density,
                            Items: regionItems,
                            SelectedId: singleRegionId,
                            OnSelect: (id string) -> {
                                singleRegionId = id.Length == 0 ? nil : id
                                Rebuild()
                            },
                        },
                    },
                    Container{
                        FlexGrow: 1.0,
                        FlexBasis: 220.0,
                        MinWidth: 200.0,
                        ComboBox{
                            Label: "Multi-select",
                            Placeholder: "Choose capabilities...",
                            Multiple: true,
                            Searchable: true,
                            Clearable: true,
                            Density: Props.Density,
                            Items: featureItems,
                            SelectedIds: multiFeatureIds,
                            OnSelectionChange: (ids IReadOnlyList[string]) -> {
                                multiFeatureIds = ids
                                Rebuild()
                            },
                        },
                    },
                    Container{
                        FlexGrow: 1.0,
                        FlexBasis: 220.0,
                        MinWidth: 200.0,
                        ComboBox{
                            Label: "Free-text create",
                            Placeholder: "Pick or type a new label...",
                            Searchable: true,
                            AllowFreeText: true,
                            Clearable: true,
                            Density: Props.Density,
                            Items: customItems.ToArray(),
                            SelectedId: freeTextId,
                            OnSelect: (id string) -> {
                                freeTextId = id.Length == 0 ? nil : id
                                Rebuild()
                            },
                            OnCreate: (text string) -> addCustomOption(text),
                        },
                    },
                },
                Text{
                    Content: "Single: ${singleSummary} | Multi: ${multiSummary} | Custom count: ${customItems.Count}",
                    Opacity: 0.75,
                },
            }
        )

        let dateHint Blob = if let badDraft = invalidDateDraft {
            Banner{
                Variant: BannerVariant.Inline,
                Tone: Tone.Warning,
                Content: "Rejected draft: \"${badDraft}\"",
            }.Build()
        } else {
            Text{Content: "Tip: type \"2026-99-99\" and press Enter to trigger OnInvalid.", Opacity: 0.65}
        }
        let calendarAndDateSection = Props.Section(
            "Calendar & DatePicker",
            "Standalone calendar grid and editable date field with popup and parse feedback.",
            Row{
                Gap: 20.0,
                FlexWrap: FlexWrap.Wrap,
                Width: Length.Percent(100.0),
                Column{
                    Gap: 8.0,
                    Calendar{
                        Value: calendarDate,
                        Culture: CultureInfo.InvariantCulture,
                        Density: Props.Density,
                        AccessibilityName: "Standalone calendar",
                        OnChange: (next DateOnly) -> {
                            calendarDate = next
                            Rebuild()
                        },
                    },
                    Text{Content: "Calendar selected: ${formatDate(calendarDate)}", Opacity: 0.75},
                },
                Column{
                    Gap: 12.0,
                    FlexGrow: 1.0,
                    FlexBasis: 280.0,
                    MinWidth: 240.0,
                    DatePicker{
                        Label: "Release target",
                        Description: "Enter yyyy-MM-dd or open the calendar popup. Invalid input raises a warning.",
                        Placeholder: "yyyy-MM-dd",
                        Value: pickedDate,
                        Clearable: true,
                        Culture: CultureInfo.InvariantCulture,
                        InvalidMessage: "Use yyyy-MM-dd format.",
                        Density: Props.Density,
                        OnChange: (next DateOnly?) -> {
                            pickedDate = next
                            invalidDateDraft = nil
                            Rebuild()
                        },
                        OnInvalid: (draft string) -> {
                            invalidDateDraft = draft
                            Props.PushToast("Invalid date", "Could not parse \"${draft}\".", Tone.Warning)
                            Rebuild()
                        },
                    },
                    Text{Content: "Picked date: ${formatDate(pickedDate)}", Opacity: 0.75},
                    dateHint,
                },
            }
        )

        let timeSection = Props.Section(
            "TimePicker",
            "24-hour (15-minute step) and 12-hour (AM/PM) clearable time pickers.",
            Row{
                Gap: 20.0,
                FlexWrap: FlexWrap.Wrap,
                Width: Length.Percent(100.0),
                Column{
                    Gap: 8.0,
                    FlexGrow: 1.0,
                    FlexBasis: 240.0,
                    MinWidth: 220.0,
                    TimePicker{
                        Label: "24-hour (15m step)",
                        Value: time24,
                        Use24Hour: true,
                        MinuteIncrement: 15,
                        Clearable: true,
                        Culture: CultureInfo.InvariantCulture,
                        Density: Props.Density,
                        OnChange: (next TimeOnly?) -> {
                            time24 = next
                            Rebuild()
                        },
                    },
                    Text{Content: "24h value: ${formatTime24(time24)}", Opacity: 0.75},
                },
                Column{
                    Gap: 8.0,
                    FlexGrow: 1.0,
                    FlexBasis: 240.0,
                    MinWidth: 220.0,
                    TimePicker{
                        Label: "12-hour (AM/PM)",
                        Value: time12,
                        Use24Hour: false,
                        Clearable: true,
                        Culture: CultureInfo.InvariantCulture,
                        Density: Props.Density,
                        OnChange: (next TimeOnly?) -> {
                            time12 = next
                            Rebuild()
                        },
                    },
                    Text{Content: "12h value: ${formatTime12(time12)}", Opacity: 0.75},
                },
            }
        )

        let pickedHex = formatRgbaHex(pickedColor)
        let compactHex = formatRgbaHex(compactColor)
        let previewTextColor = contrastForeground(pickedColor)
        let colorSection = Props.Section(
            "ColorPicker",
            "Full OKLCH/HSL/HSV picker with alpha and hex input alongside a compact picker.",
            Column{
                Gap: 16.0,
                Width: Length.Percent(100.0),
                Container{
                    Width: Length.Percent(100.0),
                    Padding: Edges(14.0, 16.0),
                    BorderRadius: 10.0,
                    BorderWidth: 1.0,
                    BorderColor: Color.Rgba(128, 138, 156, 120),
                    BackgroundColor: pickedColor,
                    Row{
                        JustifyContent: JustifyContent.SpaceBetween,
                        AlignItems: AlignItems.Center,
                        FlexWrap: FlexWrap.Wrap,
                        Gap: 10.0,
                        Text{Content: "Selected color: ${pickedHex}", Color: previewTextColor, FontWeight: 600,},
                        Text{
                            Content: "Mode: ${colorMode} | RGBA(${pickedColor.R}, ${pickedColor.G}, ${pickedColor.B}, ${pickedColor.A})",
                            Color: previewTextColor,
                        },
                    },
                },
                Row{
                    Gap: 24.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Start,
                    Column{
                        Gap: 8.0,
                        Text{Content: "Full picker (alpha + hex)", FontWeight: 600},
                        ColorPicker{
                            Value: pickedColor,
                            Mode: colorMode,
                            ShowAlpha: true,
                            ShowHexInput: true,
                            Density: Props.Density,
                            AccessibilityName: "Primary color picker",
                            OnChange: (next Color) -> {
                                pickedColor = next
                                Rebuild()
                            },
                            OnModeChange: (next ColorMode) -> {
                                colorMode = next
                                Rebuild()
                            },
                        },
                    },
                    Column{
                        Gap: 8.0,
                        Text{Content: "Compact picker", FontWeight: 600},
                        ColorPicker{
                            Value: compactColor,
                            Compact: true,
                            WheelSize: 180.0,
                            Density: Props.Density,
                            AccessibilityName: "Compact color picker",
                            OnChange: (next Color) -> {
                                compactColor = next
                                Rebuild()
                            },
                        },
                        Row{
                            Gap: 8.0,
                            AlignItems: AlignItems.Center,
                            Container{
                                Width: 20.0,
                                Height: 20.0,
                                BorderRadius: 4.0,
                                BackgroundColor: compactColor,
                                BorderWidth: 1.0,
                                BorderColor: Color.Rgba(128, 138, 156, 140),
                            },
                            Text{Content: compactHex, Opacity: 0.8},
                        },
                    },
                },
            }
        )

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            comboSection,
            calendarAndDateSection,
            timeSection,
            colorSection,
        }
    }
}
