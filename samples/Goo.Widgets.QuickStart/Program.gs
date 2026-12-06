package Goo.Widgets.QuickStart

import Goo
import Goo.Widgets
import Goo.Widgets.Actions
import Goo.Widgets.Colors

class ColorPickerHost : Cell {
    private let initialColor int32 = 0x4F8FEA
    private var liveColor int32 = 0x4F8FEA
    private var committedColor int32 = 0x4F8FEA

    override func Build() Blob {
        let reset Blob = ActionButton{Content: "Reset", OnClick: () -> ResetColor()}
        reset.Key = "reset"
        return Container{
            Width: Percent(100.0),
            Height: Percent(100.0),
            Padding: 16.0,
            Gap: 8.0,
            FlexDirection: FlexDirection.Column,
            Cell.Mount[ColorPickerInput, ColorPicker](
                "color-picker",
                ColorPickerInput{
                    Value: liveColor,
                    WheelSize: 260.0,
                    AccessibilityName: "Theme color",
                    OnChange: (value int32) -> SetLiveColor(value),
                    OnCommit: (value int32) -> CommitColor(value),
                }
            ),
            Text{
                Content: "Committed #${ColorMath.Hex(committedColor)}",
                Key: "committed-value",
                FontSize: 12.0,
            },
            reset,
        }
    }

    private func SetLiveColor(value int32) {
        liveColor = value
    }

    private func CommitColor(value int32) {
        liveColor = value
        committedColor = value
    }

    private func ResetColor() {
        liveColor = initialColor
        committedColor = initialColor
    }
}

func Main() {
    Application.Configure("Color picker usage", "1.0.0", "com.example.colorpicker-usage")
    let root = ColorPickerHost{}
    let window = Window{Title: "Color picker usage", Size: LayoutSize(420, 560), Root: root}
    Application.Run(window)
}
