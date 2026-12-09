package Goo.Widgets.QuickStart

import Goo
import Goo.Widgets

class QuickStartView : Cell {
    private var selected bool = false
    private var dismissed bool = false
    private var progress float64 = 0.35

    protected override func Build() Blob {
        let root = Column{Width: Length.Percent(100.0), Height: Length.Percent(100.0), Padding: 20.0, Gap: 12.0,}
        if !dismissed {
            root.Add(
                Banner{
                    Title: "Deployment ready",
                    Content: "All checks passed.",
                    Tone: Tone.Success,
                    OnDismiss: () -> {
                        dismissed = true
                        Rebuild()
                    },
                }
            )
        }
        root.Add(
            Card{
                Title: "Release status",
                Subtitle: "Goo 0.33.0 widgets",
                HeaderAction: Badge{Content: "Active", Tone: Tone.Info},
                Content: Column{
                    Gap: 10.0,
                    ProgressBar{Value: progress, Tone: Tone.Info, AccessibilityName: "Upload progress"},
                    Row{
                        Gap: 8.0,
                        AlignItems: AlignItems.Center,
                        Chip{
                            Label: "Notify team",
                            Selected: selected,
                            OnClick: () -> {
                                selected = !selected
                                Rebuild()
                            },
                        },
                        Avatar("AL", 32.0),
                        Kbd(Key.K, KeyModifiers.Ctrl),
                    },
                },
                Footer: Row{
                    Gap: 8.0,
                    AlignItems: AlignItems.Center,
                    Spinner(16.0, "Syncing"),
                    Text("Syncing workspace"),
                },
            }
        )
        return root
    }
}

func Main() {
    let window = Window{Title: "Goo Widgets QuickStart", Size: LayoutSize(480.0, 360.0), Root: QuickStartView(),}
    Application.Run(window)
}
