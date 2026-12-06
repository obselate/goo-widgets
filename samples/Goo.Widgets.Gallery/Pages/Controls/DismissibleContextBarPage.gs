package Goo.Widgets.Gallery.Pages.Controls

import Goo
import Goo.Widgets
import Goo.Widgets.Feedback
import Goo.Widgets.Gallery

class DismissibleContextBarPage : GalleryPage {
    public override func Title() string -> "DismissibleContextBar"

    public override func Build() Blob {
        let theme = GalleryTheme.Read()
        let baseContent = Text{Content: "3 items selected in current query", FontSize: 13.0, FontWeight: 600}

        let baseBar = DismissibleContextBar{Content: baseContent, AccessibilityName: "Selection context",}

        let customActionContent = Text{
            Content: "Filters applied ∶ Status = Active, Priority = High",
            FontSize: 13.0,
            FontWeight: 600
        }
        let customActionBar = baseBar with{
            Content = customActionContent,
            AccessibilityName = "Active filter context",
            DismissText = "Clear all",
            DismissAccessibilityName = "Clear all filters",
        }

        let disabledContent = Text{
            Content: "Applying batch operation",
            FontSize: 13.0,
            FontWeight: 600
        }
        let disabledBar = baseBar with{
            Content = disabledContent,
            AccessibilityName = "Locked batch operation context",
            DismissText = "Locked",
            Disabled = true,
        }

        let customStyleContent = Text{
            Content: "Production workspace connected ∶ 12 nodes online",
            FontSize: 13.0,
            FontWeight: 700
        }
        let customStyleBar = baseBar with{
            Content = customStyleContent,
            AccessibilityName = "Workspace status context",
            DismissText = "Close",
            DismissAccessibilityName = "Close workspace banner",
            BorderColor = theme.StrongBorderColor,
            DismissTextColor = theme.TextColor,
            DismissFocusBorderColor = theme.FocusColor,
            PaddingHorizontal = 16.0,
            PaddingVertical = 10.0,
            BorderRadius = 10.0,
            DismissBorderRadius = 6.0,
            Gap = 16.0,
        }

        return Container{Width: 620.0, Gap: 14.0, baseBar.Build(), customActionBar.Build(), disabledBar.Build(), customStyleBar.Build()}
    }
}
