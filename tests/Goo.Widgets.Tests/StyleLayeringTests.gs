package Goo.Widgets.Tests

import Goo
import Goo.Embedding
import Goo.Widgets
import System
import System.Collections.Generic
import System.Linq
import System.Reflection
import Xunit

@Collection("GooWindow")
public open class StyleLayeringTests {
    @Fact
    public func EmptyStyleOverridesKeepWidgetLayoutAtEveryDensity() {
        Application.Renderer = RendererPreference.Software
        let changed = List[string]()
        for sample in samples() {
            let type = sample.GetType()
            let density = type.GetProperty("Density")
            for value in Enum.GetValues[Density]() {
                if density == nil && value != Density.Standard {
                    continue
                }
                let baseline = capture(copyWith(sample, density, value))
                for slot in type.GetProperties().Where(p -> p.PropertyType == typeof(Style)) {
                    if slot.GetValue(sample) != nil {
                        continue
                    }
                    let styled = copyWith(copyWith(sample, density, value), slot, Style{})
                    if !baseline.AsSpan().SequenceEqual(capture(styled)) {
                        changed.Add("${type.Name}.${slot.Name} at $value")
                    }
                }
            }
        }
        Assert.Empty(changed)
    }

    shared {
        private func samples()[]object {
            let options = []SelectionItem{SelectionItem("a", "Alpha"), SelectionItem("b", "Beta")}
            let destinations = []NavigationItem{NavigationItem("a", "Alpha"), NavigationItem("b", "Beta")}
            let words = []string{"one", "two"}
            let date = DateOnly(2026, 1, 15)
            let bounded = () -> Style{Width: 300.0, Height: 200.0}
            return []object{
                ActionButton{Content: "Run"},
                Calendar{Value: date, Today: date},
                Checkbox{Label: "Check"},
                ComboBox{Items: options, SelectedId: "a", Open: true},
                CommandPalette{Open: true, Items: []CommandItem{CommandItem("a", "Alpha")}},
                DataGrid[string]{
                    Columns: []DataGridColumn[string]{DataGridColumn[string]("v", "Value", (s string) -> s, 120.0)},
                    Rows: words,
                    RowKey: (s string) -> s,
                    Style: bounded(),
                },
                DatePicker{Value: date, Today: date, Open: true},
                Disclosure{Label: "More", Expanded: true, Content: Text("Body")},
                IconButton{Icon: Text("i"), AccessibilityName: "Info"},
                ListRow{Title: "Row"},
                ListView{Items: []ListViewItem{ListViewItem{Id: "a", Label: "Alpha"}}, Style: bounded()},
                NavigationRail{Items: destinations, SelectedId: "a", Expanded: true},
                NumberInput{Value: 5.0},
                RadioButton{Label: "Radio"},
                SearchList{Items: options, Style: bounded()},
                TabBar{Items: destinations, SelectedId: "a"},
                TextArea{Value: "text", Invalid: true},
                TextField{Value: "text"},
                TextField{Value: "text", Invalid: true},
                TextField{Value: "text", Clearable: true},
                ToggleGroup{Items: []ToggleOption{ToggleOption("a", "Alpha")}, SelectedId: "a"},
                ToggleSwitch{Label: "Switch"},
                TokenInput{Value: words},
                TreeView{Nodes: []TreeNode{TreeNode{Id: "a", Label: "Alpha"}}, Style: bounded()},
            }
        }

        private func copyWith(widget object, property PropertyInfo?, value object) object {
            let copy = typeof(object).GetMethod("MemberwiseClone", BindingFlags.NonPublic | BindingFlags.Instance)!!.Invoke(widget, nil)!!
            property?.SetValue(copy, value)
            return copy
        }

        private func capture(widget object)[]uint8 {
            let build = widget.GetType().GetMethod("Build", Type.EmptyTypes)!!
            let page = DelegateCell(() -> Column{
                Width: Length.Percent(100.0),
                Height: Length.Percent(100.0),
                Padding: 10.0,
                AlignItems: AlignItems.Start,
                build.Invoke(widget, nil) as Blob,
            })
            using let host = HeadlessWindowHost(page, 480, 400)
            for _ in 0 ... 12 {
                host.RenderFrame()
            }
            return host.Capture().Pixels
        }
    }
}
