package Goo.Widgets.Gallery

import Goo
import Goo.Widgets
import System
import System.Collections.Generic

internal class SurfacesPageCell : Cell[GalleryContext] {
    private var cardClicks int32 = 0
    private let activeFilters HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private let tagChips List[string] = List[string]()

    shared {
        private let filterOptions[]string = []string{"Vulkan", "Wayland", "G#", "A11y"}
        private let defaultTags[]string = []string{"Release", "Desktop", "Wayland", "GPU"}
        private let teamNames[]string = []string{"Ada Lin", "Milo Park", "Sora Chen", "Jude Reed", "Nia Soto"}
        private let teamInitials[]string = []string{"AL", "MP", "SC", "JR", "NS"}
    }

    public init() {
        let _ = activeFilters.Add("Vulkan")
        let _ = activeFilters.Add("Wayland")
        resetTags()
    }

    private func resetTags() {
        tagChips.Clear()
        for tag in defaultTags {
            tagChips.Add(tag)
        }
    }

    private func toggleFilter(name string) {
        if !activeFilters.Remove(name) {
            let _ = activeFilters.Add(name)
        }
        Rebuild()
    }

    private func removeTag(tag string) {
        let _ = tagChips.Remove(tag)
        Rebuild()
    }

    protected override func Build() Blob {
        let cardsRow = Row{
            Gap: 12.0,
            FlexWrap: FlexWrap.Wrap,
            Width: Length.Percent(100.0),
            Card{
                Variant: CardVariant.Card,
                Title: "Card",
                Subtitle: "Rounded panel surface",
                Content: Text("Default elevated container for grouped content."),
                Style: Style{FlexGrow: 1.0, FlexBasis: 200.0, MinWidth: 180.0},
            },
            Card{
                Variant: CardVariant.Panel,
                Title: "Panel",
                Subtitle: "Square-cornered surface",
                Content: Text("Flat docked surface suited for split panes and sidebars."),
                Style: Style{FlexGrow: 1.0, FlexBasis: 200.0, MinWidth: 180.0},
            },
            Card{
                Variant: CardVariant.Frame,
                Title: "Frame",
                Subtitle: "Transparent outline",
                Content: Text("Bordered region that inherits the canvas behind it."),
                Style: Style{FlexGrow: 1.0, FlexBasis: 200.0, MinWidth: 180.0},
            },
            Card{
                Variant: CardVariant.Well,
                Title: "Well",
                Subtitle: "Recessed surface",
                Content: Text("Sunken container for previews and secondary metadata."),
                Style: Style{FlexGrow: 1.0, FlexBasis: 200.0, MinWidth: 180.0},
            },
            Card{
                Variant: CardVariant.Card,
                Title: "Interactive Card",
                Subtitle: "Activated ${cardClicks} times",
                Content: Text("Click or press Enter to trigger an action."),
                OnClick: () -> {
                    cardClicks++
                    Props.PushToast("Card activated", "Total activations: ${cardClicks}", Tone.Info)
                    Rebuild()
                },
                Style: Style{FlexGrow: 1.0, FlexBasis: 200.0, MinWidth: 180.0},
            },
        }

        let emptyStateSection = Props.Section(
            "EmptyState",
            "Centered placeholder with heading, copy, and primary action.",
            EmptyState{
                Title: "No saved workspaces",
                Description: "Create a workspace to organize scenes, themes, and assets.",
                Action: ActionButton{
                    Content: "Create workspace",
                    Variant: ButtonVariant.Primary,
                    Density: Props.Density,
                    OnClick: () -> Props.PushToast("Workspace created", "Opened a blank workspace.", Tone.Success),
                },
            }
        )

        let kbdSection = Props.Section(
            "Kbd",
            "Keycap and plain shortcut formatting across single chords and sequences.",
            Row{
                Gap: 20.0,
                FlexWrap: FlexWrap.Wrap,
                AlignItems: AlignItems.Center,
                Row{Gap: 8.0, AlignItems: AlignItems.Center, Text("Command palette"), Kbd(Key.K, KeyModifiers.Ctrl)},
                Row{Gap: 8.0, AlignItems: AlignItems.Center, Text("Format file"), Kbd("Shift+Alt+F")},
                Row{
                    Gap: 8.0,
                    AlignItems: AlignItems.Center,
                    Text("Comment chord"),
                    Kbd{Keys: []KeyChord{KeyChord(Key.K, KeyModifiers.Ctrl), KeyChord(Key.C, KeyModifiers.Ctrl)}},
                },
                Row{
                    Gap: 8.0,
                    AlignItems: AlignItems.Center,
                    Text("Plain text"),
                    Kbd{Shortcut: "Ctrl+Shift+P", Keycaps: false},
                },
            }
        )

        let groupAvatars = []Avatar{
            Avatar{
                FallbackText: teamInitials[0],
                Tone: Tone.Info,
                Presence: StatusState.Done,
                AccessibilityName: teamNames[0]
            },
            Avatar{
                FallbackText: teamInitials[1],
                Tone: Tone.Success,
                Presence: StatusState.Running,
                AccessibilityName: teamNames[1]
            },
            Avatar{
                FallbackText: teamInitials[2],
                Tone: Tone.Warning,
                Presence: StatusState.Waiting,
                AccessibilityName: teamNames[2]
            },
            Avatar{
                FallbackText: teamInitials[3],
                Tone: Tone.Danger,
                Presence: StatusState.Failed,
                AccessibilityName: teamNames[3]
            },
            Avatar{
                FallbackText: teamInitials[4],
                Tone: Tone.Neutral,
                Presence: StatusState.Offline,
                AccessibilityName: teamNames[4]
            },
        }

        let avatarSection = Props.Section(
            "Avatar & AvatarGroup",
            "Initials, scale sizes, presence indicators, and selectable overlapping groups.",
            Column{
                Gap: 14.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 12.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    Avatar{
                        FallbackText: "AL",
                        Size: 28.0,
                        Tone: Tone.Info,
                        Presence: StatusState.Done,
                        AccessibilityName: "Ada Lin"
                    },
                    Avatar{
                        FallbackText: "MP",
                        Size: 36.0,
                        Tone: Tone.Success,
                        Presence: StatusState.Running,
                        AccessibilityName: "Milo Park"
                    },
                    Avatar{
                        FallbackText: "SC",
                        Size: 44.0,
                        Tone: Tone.Warning,
                        Presence: StatusState.Waiting,
                        AccessibilityName: "Sora Chen"
                    },
                    Avatar{
                        FallbackText: "JR",
                        Size: 48.0,
                        Tone: Tone.Danger,
                        Presence: StatusState.Failed,
                        AccessibilityName: "Jude Reed"
                    },
                    Avatar{
                        FallbackText: "NS",
                        Size: 52.0,
                        Tone: Tone.Neutral,
                        Presence: StatusState.Offline,
                        AccessibilityName: "Nia Soto"
                    },
                },
                Row{
                    Gap: 12.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    Text("Team group (max 3 visible):"),
                    AvatarGroup{
                        Items: groupAvatars,
                        Max: 3,
                        Size: 38.0,
                        AccessibilityName: "Project members",
                        OnSelect: (index int32) -> {
                            let member = index >= 0 && index < teamNames.Length ? teamNames[index] : "Member"
                            Props.PushToast("Avatar selected", "${member} selected from group.", Tone.Info)
                        },
                    },
                },
            }
        )

        let filterRow = Row{Gap: 8.0, FlexWrap: FlexWrap.Wrap, AlignItems: AlignItems.Center}
        for filterName in filterOptions {
            let option = filterName
            filterRow.Add(
                Chip{
                    Key: "filter-${option}",
                    Label: option,
                    Selected: activeFilters.Contains(option),
                    Tone: Tone.Info,
                    OnClick: () -> toggleFilter(option),
                }.Build()
            )
        }

        let tagRow = Row{Gap: 8.0, FlexWrap: FlexWrap.Wrap, AlignItems: AlignItems.Center}
        for i in 0 ... tagChips.Count {
            let tag = tagChips[i]
            tagRow.Add(
                Chip{
                    Key: "tag-${tag}",
                    Label: tag,
                    Tone: Tone.Neutral,
                    RemoveLabel: "Remove ${tag}",
                    OnRemove: () -> removeTag(tag),
                }.Build()
            )
        }
        if tagChips.Count == 0 {
            tagRow.Add(Text{Content: "All tag chips removed.", Opacity: 0.7})
        }

        let activeList = activeFilters.Count > 0 ? String.Join(", ", activeFilters) : "None"
        let chipSection = Props.Section(
            "Chip",
            "Selectable filter toggles and dismissible tag chips.",
            Column{
                Gap: 12.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 10.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    Text("Filters:"),
                    filterRow,
                    Text{Content: "Active: ${activeList}", Opacity: 0.75},
                },
                Row{
                    Gap: 10.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    Text("Tags:"),
                    tagRow,
                    ActionButton{
                        Content: "Reset chips",
                        Variant: ButtonVariant.Outline,
                        Density: Props.Density,
                        OnClick: () -> {
                            resetTags()
                            activeFilters.Clear()
                            let _ = activeFilters.Add("Vulkan")
                            let _ = activeFilters.Add("Wayland")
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
            Props.Section("Card Variants", "Card, Panel, Frame, Well, and clickable Card surfaces.", cardsRow),
            emptyStateSection,
            kbdSection,
            avatarSection,
            chipSection,
        }
    }
}

internal class FeedbackPageCell : Cell[GalleryContext] {
    private var progress float64 = 0.64
    private let dismissedBanners HashSet[string] = HashSet[string](StringComparer.Ordinal)

    shared {
        private let bellPath VectorPath = VectorPath.Parse(
            "M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z",
            24.0,
            24.0
        )
    }

    public init() { }

    private func dismissBanner(id string) {
        let _ = dismissedBanners.Add(id)
        Rebuild()
    }

    private func buildBellIcon() Shape -> Shape{
        Path: bellPath,
        Width: 16.0,
        Height: 16.0,
        Fit: ContentFit.Contain,
        Fill: Paint.CurrentColor,
        Accessibility: Accessibility{Hidden: true},
    }

    protected override func Build() Blob {
        let badgeSection = Props.Section(
            "Badge",
            "Counts, capped totals, status dots, anchored counters, and operational states.",
            Column{
                Gap: 14.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 14.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    Badge{Count: 7, Tone: Tone.Info},
                    Badge{Count: 148, MaxCount: 99, Tone: Tone.Danger},
                    Badge{Tone: Tone.Success, AccessibilityName: "Active dot"},
                    Badge("v0.33", Tone.Neutral),
                    Badge("Beta", Tone.Warning),
                    Badge{
                        Count: 12,
                        MaxCount: 99,
                        Tone: Tone.Danger,
                        Anchor: IconButton{
                            Icon: buildBellIcon(),
                            AccessibilityName: "Notifications",
                            Variant: ButtonVariant.Outline,
                            Density: Props.Density,
                            OnClick: () -> Props.PushToast("Notifications", "12 unread alerts.", Tone.Info),
                        }.Build(),
                    },
                },
                Row{
                    Gap: 16.0,
                    FlexWrap: FlexWrap.Wrap,
                    AlignItems: AlignItems.Center,
                    Badge{Status: StatusState.Idle},
                    Badge{Status: StatusState.Running},
                    Badge{Status: StatusState.Waiting},
                    Badge{Status: StatusState.Done},
                    Badge{Status: StatusState.Failed},
                    Badge{Status: StatusState.Offline},
                },
            }
        )

        let bannerStack = Column{Gap: 10.0, Width: Length.Percent(100.0)}
        if !dismissedBanners.Contains("filled") {
            bannerStack.Add(
                Banner{
                    Key: "banner-filled",
                    Variant: BannerVariant.Filled,
                    Tone: Tone.Info,
                    Title: "Build pipeline connected",
                    Content: "Artifacts stream directly into the local cache.",
                    Action: ActionButton{
                        Content: "Inspect",
                        Variant: ButtonVariant.Outline,
                        Density: Density.Compact,
                        OnClick: () -> Props.PushToast("Pipeline details", "Cache hit rate is 96%.", Tone.Info),
                    },
                    OnDismiss: () -> dismissBanner("filled"),
                }.Build()
            )
        }
        if !dismissedBanners.Contains("rule") {
            bannerStack.Add(
                Banner{
                    Key: "banner-rule",
                    Variant: BannerVariant.Rule,
                    Tone: Tone.Success,
                    Title: "Release checks passed",
                    Content: "All widget suites completed with zero failures.",
                    OnDismiss: () -> dismissBanner("rule"),
                }.Build()
            )
        }
        if !dismissedBanners.Contains("inline") {
            bannerStack.Add(
                Banner{
                    Key: "banner-inline",
                    Variant: BannerVariant.Inline,
                    Tone: Tone.Warning,
                    Content: "Fallback fonts are active until custom typography loads.",
                    OnDismiss: () -> dismissBanner("inline"),
                }.Build()
            )
        }
        if !dismissedBanners.Contains("bar") {
            bannerStack.Add(
                Banner{
                    Key: "banner-bar",
                    Variant: BannerVariant.Bar,
                    Tone: Tone.Danger,
                    Title: "Storage quota low",
                    Content: "Free space dropped below 500 MB on the build volume.",
                    Action: ActionButton{
                        Content: "Clean cache",
                        Variant: ButtonVariant.Danger,
                        Density: Density.Compact,
                        OnClick: () -> Props.PushToast("Cache cleaned", "Reclaimed 1.2 GB.", Tone.Success),
                    },
                    OnDismiss: () -> dismissBanner("bar"),
                }.Build()
            )
        }
        if dismissedBanners.Count == 4 {
            bannerStack.Add(Text{Content: "All banners dismissed.", Opacity: 0.75})
        }
        bannerStack.Add(
            Row{
                Gap: 8.0,
                ActionButton{
                    Content: "Restore banners",
                    Variant: ButtonVariant.Outline,
                    Density: Props.Density,
                    Disabled: dismissedBanners.Count == 0,
                    OnClick: () -> {
                        dismissedBanners.Clear()
                        Rebuild()
                    },
                },
            }
        )

        let bannerSection = Props.Section(
            "Banner",
            "Filled, Rule, Inline, and Bar variants with tones, actions, and dismissal.",
            bannerStack
        )

        let percent = int32(Math.Round(progress * 100.0))
        let progressSection = Props.Section(
            "ProgressBar",
            "Determinate progress bars across semantic tones driven by a live slider.",
            Column{
                Gap: 10.0,
                Width: Length.Percent(100.0),
                Slider{
                    Label: "Progress",
                    Value: progress,
                    Minimum: 0.0,
                    Maximum: 1.0,
                    Step: 0.01,
                    ShowValue: true,
                    Density: Props.Density,
                    FormatValue: (v float64) -> "${int32(Math.Round(v * 100.0))}%",
                    OnChange: (next float64) -> {
                        progress = next
                        Rebuild()
                    },
                },
                ProgressBar{
                    Value: progress,
                    Tone: Tone.Neutral,
                    ValueText: "${percent}%",
                    AccessibilityName: "Neutral progress"
                },
                ProgressBar{
                    Value: progress,
                    Tone: Tone.Info,
                    ValueText: "${percent}%",
                    AccessibilityName: "Info progress"
                },
                ProgressBar{
                    Value: progress,
                    Tone: Tone.Success,
                    ValueText: "${percent}%",
                    AccessibilityName: "Success progress"
                },
                ProgressBar{
                    Value: progress,
                    Tone: Tone.Warning,
                    ValueText: "${percent}%",
                    AccessibilityName: "Warning progress"
                },
                ProgressBar{
                    Value: progress,
                    Tone: Tone.Danger,
                    ValueText: "${percent}%",
                    AccessibilityName: "Danger progress"
                },
            }
        )

        let spinnerSection = Props.Section(
            "Spinner",
            "Ring and Bars indicators across sizes and semantic tones.",
            Row{
                Gap: 20.0,
                FlexWrap: FlexWrap.Wrap,
                AlignItems: AlignItems.Center,
                Spinner{Variant: SpinnerVariant.Ring, Size: 18.0, Tone: Tone.Neutral, Label: "Small ring"},
                Spinner{Variant: SpinnerVariant.Ring, Size: 24.0, Tone: Tone.Info, Label: "Info ring"},
                Spinner{Variant: SpinnerVariant.Ring, Size: 32.0, Tone: Tone.Success, Label: "Success ring"},
                Spinner{Variant: SpinnerVariant.Bars, Size: 20.0, Tone: Tone.Warning, Label: "Warning bars"},
                Spinner{Variant: SpinnerVariant.Bars, Size: 28.0, Tone: Tone.Danger, Label: "Danger bars"},
            }
        )

        let skeletonSection = Props.Section(
            "Skeleton",
            "Circle, Text, and Rectangle loading placeholders.",
            Column{
                Gap: 12.0,
                Width: Length.Percent(100.0),
                Row{
                    Gap: 12.0,
                    AlignItems: AlignItems.Center,
                    Width: Length.Percent(100.0),
                    Skeleton{Variant: SkeletonVariant.Circle, Size: 44.0},
                    Container{
                        FlexGrow: 1.0,
                        FlexBasis: 0.0,
                        MinWidth: 0.0,
                        Skeleton{Variant: SkeletonVariant.Text, Lines: 3},
                    },
                },
                Skeleton{Variant: SkeletonVariant.Rectangle, Style: Style{Width: Length.Percent(100.0), Height: 60.0}},
            }
        )

        let toastSection = Props.Section(
            "ToastHost",
            "Launch live notifications in the bottom-end overlay stack.",
            Row{
                Gap: 10.0,
                FlexWrap: FlexWrap.Wrap,
                ActionButton{
                    Content: "Info toast",
                    Variant: ButtonVariant.Default,
                    Density: Props.Density,
                    OnClick: () -> Props.PushToast("Sync started", "Checking remote workspace state.", Tone.Info),
                },
                ActionButton{
                    Content: "Success toast",
                    Variant: ButtonVariant.Primary,
                    Density: Props.Density,
                    OnClick: () -> Props.PushToast("Saved", "Changes written to disk.", Tone.Success),
                },
                ActionButton{
                    Content: "Warning toast",
                    Variant: ButtonVariant.Outline,
                    Density: Props.Density,
                    OnClick: () -> Props.PushToast("High latency", "Response took 840 ms.", Tone.Warning),
                },
                ActionButton{
                    Content: "Danger toast",
                    Variant: ButtonVariant.Danger,
                    Density: Props.Density,
                    OnClick: () -> Props.PushToast("Deploy failed", "Target host rejected the upload.", Tone.Danger),
                },
            }
        )

        return Column{
            Gap: 16.0,
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            badgeSection,
            bannerSection,
            progressSection,
            spinnerSection,
            skeletonSection,
            toastSection,
        }
    }
}
