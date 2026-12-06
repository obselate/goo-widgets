package Goo.Widgets.Gallery.Pages.Layout

import Goo
import Goo.Widgets
import Goo.Widgets.Gallery
import Goo.Widgets.Layout

internal class ManagedDialogExample : Cell {
    private var isOpen bool = true
    private var nested bool
    private var result string = "Ready for review"
    private func Open() {
        isOpen = true
        Rebuild()
    }

    private func OpenNested() {
        nested = true
        Rebuild()
    }

    private func Close() {
        isOpen = false
        Rebuild()
    }

    private func CloseNested() {
        nested = false
        Rebuild()
    }

    private func BuildOpenButton() Blob {
        let button = Button{
            Key: "open",
            Width: 160.0,
            Height: 36.0,
            BackgroundColor: GalleryTheme.Read().AccentColor,
            BorderRadius: 6.0,
            OnClick: Open,
            Text{Content: "Review change", Color: GalleryTheme.Read().OnAccentColor}
        }
        WidgetKeyBindings.BindActivation(button)
        return button
    }

    private func BuildNestedButton() Blob {
        let button = Button{
            Height: 34.0,
            BackgroundColor: GalleryTheme.Read().SunkenColor,
            BorderRadius: 5.0,
            OnClick: OpenNested,
            Text{Content: "Open nested confirmation"}
        }
        WidgetKeyBindings.BindActivation(button)
        return button
    }

    public override func Build() Blob -> Container{
        Width: 720.0,
        Height: 420.0,
        Gap: 16.0,
        BuildOpenButton(),
        Text{Key: "status", Content: result},
        Cell.Mount[ModalDialog, ModalDialogHost](
            "dialog",
            ModalDialog{
                Open: isOpen,
                Width: 500.0,
                AccessibilityName: "Review deployment",
                Header: Text{Content: "Review deployment", FontSize: 22.0, FontWeight: 700},
                Content: Container{
                    Gap: 16.0,
                    Text{
                        Content: "Deploy three services to production.",
                    },
                    TextEntry{
                        Value: "Production update",
                        Width: Percent(100.0),
                        Height: 36.0,
                        Padding: 8.0,
                        BackgroundColor: GalleryTheme.Read().FieldColor,
                        Accessibility: Accessibility{Name: "Change label"}
                    },
                    BuildNestedButton()
                },
                OnOpenChange: (isOpen bool) -> Close(),
                OnCancel: Close,
                OnConfirm: () -> {
                    result = "Change confirmed"
                    Close()
                }
            }
        ),
        Cell.Mount[ModalDialog, ModalDialogHost](
            "nested",
            ModalDialog{
                Open: nested,
                Width: 390.0,
                AccessibilityName: "Nested confirmation",
                Header: Text{Content: "Nested confirmation", FontSize: 20.0, FontWeight: 700},
                Content: Text{Content: "Discard the label change?"},
                OnOpenChange: (isOpen bool) -> CloseNested(),
                OnCancel: CloseNested,
                OnConfirm: CloseNested
            }
        ),
    }
}

internal class ModalDialogHostPage : GalleryPage {
    override func Title() string -> "Managed dialog"

    override func Build() Blob -> Cell.Mount[ManagedDialogExample](
        "managed-dialog-example",
        () -> ManagedDialogExample{}
    )
}
