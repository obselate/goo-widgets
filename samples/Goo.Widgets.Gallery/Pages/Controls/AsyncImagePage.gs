package Goo.Widgets.Gallery.Pages.Controls

import Goo
import Goo.Widgets
import Goo.Widgets.Gallery
import Goo.Widgets.Media

class AsyncImagePage : GalleryPage {
    public override func Title() string -> "AsyncImage"

    public override func Build() Blob {
        let theme = GalleryTheme.Read()
        let createImage Func[AsyncImage, Image] = (resolved) -> {
            return Image{
                Width: Percent(100.0),
                Height: Percent(100.0),
                BackgroundColor: theme.HoverColor,
                BorderRadius: resolved.BorderRadius!!,
                BorderWidth: 1.0,
                BorderColor: resolved.BorderColor!!,
            }
        }
        let customPlaceholder Func[AsyncImage, Blob] = (resolved) -> {
            return Container{
                Width: Percent(100.0),
                Height: Percent(100.0),
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                BackgroundColor: theme.SunkenColor,
                Text{
                    Content: "Custom",
                    Color: resolved.PlaceholderTextColor!!,
                    FontSize: resolved.FontSize!!,
                    FontWeight: resolved.FontWeight!!,
                },
            }
        }

        let baseImage = AsyncImage{Width: 150.0, Height: 100.0, CreateImage: createImage,}

        let readyImage = baseImage with{AccessibilityName = "Ready",}
        let loadingImage = baseImage with{AccessibilityName = "Loading", Loading = true,}
        let failedImage = baseImage with{AccessibilityName = "Failed", Failed = true,}
        let customImage = baseImage with{
            AccessibilityName = "Custom",
            Loading = true,
            CreatePlaceholder = customPlaceholder,
        }

        return Container{
            Width: Percent(100.0),
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            Gap: 12.0,
            Container{
                Width: 150.0,
                FlexDirection: FlexDirection.Column,
                AlignItems: AlignItems.Center,
                Gap: 6.0,
                readyImage.Build(),
                Text{Content: "Ready", FontSize: 12.0},
            },
            Container{
                Width: 150.0,
                FlexDirection: FlexDirection.Column,
                AlignItems: AlignItems.Center,
                Gap: 6.0,
                loadingImage.Build(),
                Text{Content: "Loading", FontSize: 12.0},
            },
            Container{
                Width: 150.0,
                FlexDirection: FlexDirection.Column,
                AlignItems: AlignItems.Center,
                Gap: 6.0,
                failedImage.Build(),
                Text{Content: "Failed", FontSize: 12.0, Color: theme.DangerColor},
            },
            Container{
                Width: 150.0,
                FlexDirection: FlexDirection.Column,
                AlignItems: AlignItems.Center,
                Gap: 6.0,
                customImage.Build(),
                Text{Content: "Custom", FontSize: 12.0},
            },
        }
    }
}
