package Goo.Widgets.Gallery.Pages.Controls

import Goo
import Goo.Widgets
import Goo.Widgets.Gallery
import Goo.Widgets.Icons
import Goo.Widgets.Inputs

class UploadTilePage : GalleryPage {
    public override func Title() string -> "UploadTile"

    public override func Build() Blob {
        let theme = GalleryTheme.Read()
        let waitingTile = UploadTile{
            AccessibilityName: "Waiting file upload specimen",
            Size: 140.0,
            Body: Container{
                FlexDirection: FlexDirection.Column,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                Gap: 6.0,
                MaterialIcons.Create("description", 28.0, theme.MutedTextColor),
                Text{Content: "report.pdf", FontSize: 11.0},
            },
            Status: Text{Content: "Waiting in queue...", FontSize: 11.0},
            Action: Container{
                Padding: Edges(2.0, 6.0),
                BorderRadius: 4.0,
                BackgroundColor: theme.HoverColor,
                MaterialIcons.Create("close", 12.0, theme.MutedTextColor),
            },
        }

        let progressTile = UploadTile{
            AccessibilityName: "Progress file upload specimen",
            Size: 140.0,
            Body: Container{
                FlexDirection: FlexDirection.Column,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                Gap: 6.0,
                MaterialIcons.Create("folder_zip", 28.0),
                Text{Content: "archive.zip", FontSize: 11.0},
            },
            Status: Text{Content: "Uploading 68%", FontSize: 11.0, FontWeight: 700},
            Action: Container{
                Padding: Edges(2.0, 6.0),
                BorderRadius: 4.0,
                BackgroundColor: theme.HoverColor,
                MaterialIcons.Create("pause", 12.0, theme.MutedTextColor),
            },
        }

        let failedTile = UploadTile{
            AccessibilityName: "Failed file upload specimen",
            Size: 140.0,
            Failed: true,
            Body: Container{
                FlexDirection: FlexDirection.Column,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                Gap: 6.0,
                MaterialIcons.Create("raw_on", 28.0, theme.DangerColor),
                Text{Content: "photo_raw.dng", FontSize: 11.0},
            },
            Status: Text{Content: "Failed ∶ Network timeout", FontSize: 10.0, Color: theme.DangerColor},
            Action: Container{
                Padding: Edges(2.0, 6.0),
                BorderRadius: 4.0,
                BackgroundColor: theme.DangerQuietColor,
                Text{Content: "RETRY", FontSize: 9.0, FontWeight: 700, Color: theme.DangerColor},
            },
        }

        let readyTile = UploadTile{
            AccessibilityName: "Ready file upload specimen",
            Size: 140.0,
            BackgroundColor: Color.Parse("#052e16"),
            BorderColor: Color.Parse("#166534"),
            StatusBackgroundColor: Color.Parse("#14532d"),
            BorderRadius: 14.0,
            Padding: 16.0,
            StatusPaddingVertical: 10.0,
            Body: Container{
                FlexDirection: FlexDirection.Column,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                Gap: 6.0,
                MaterialIcons.Create("image", 28.0, Color.Parse("#4ade80")),
                Text{Content: "banner.png", FontSize: 11.0, Color: Color.Parse("#f0fdf4")},
            },
            Status: Text{Content: "Ready / 100%", FontSize: 11.0, FontWeight: 700, Color: Color.Parse("#4ade80")},
            Action: Container{
                Padding: Edges(2.0, 6.0),
                BorderRadius: 4.0,
                BackgroundColor: Color.Parse("#166534"),
                Text{Content: "VIEW", FontSize: 9.0, FontWeight: 700, Color: Color.Parse("#bbf7d0")},
            },
        }

        return Container{
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            Gap: 24.0,
            waitingTile.Build(),
            progressTile.Build(),
            failedTile.Build(),
            readyTile.Build(),
        }
    }
}
