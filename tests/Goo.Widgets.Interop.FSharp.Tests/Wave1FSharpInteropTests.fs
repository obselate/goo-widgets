module Goo.Widgets.Interop.FSharp.Tests

open System
open Goo
open Goo.Embedding
open Goo.Widgets
open Xunit

type private HeadlessHost() =
    inherit EmbeddedWindowHost()
    override _.RequestFrame() = ()

type private CaptureAccessibility() =
    let mutable tree : AccessibilityTree = Unchecked.defaultof<_>
    let mutable hasTree = false
    member _.Tree = if hasTree then Some tree else None
    interface AccessibilityAdapter with
        member _.Update(nextTree) =
            tree <- nextTree
            hasTree <- true

type private FSharpWave1Cell() =
    inherit Cell()
    let mutable clicks = 0
    let mutable enabled = false
    let mutable selected = "a"
    let mutable rating = 2.0
    let mutable count = 1.0
    let mutable level = 0.5
    let mutable tab = "t1"
    let mutable expanded = false
    let mutable combo = "c1"
    let mutable sortCount = 0
    member _.Clicks = clicks
    member _.Enabled = enabled
    member _.Selected = selected
    member _.Rating = rating
    member _.Count = count
    member _.Level = level
    member _.Tab = tab
    member _.Expanded = expanded
    member _.Combo = combo
    member _.SortCount = sortCount
    override _.Build() : Blob =
        let col = Column(Gap = Nullable(Length.Px 8.0))
        col.Add(Card(Title = "F# Card", Content = Badge("3", Tone.Info).Build(), OnClick = Callback(Action(fun () -> clicks <- clicks + 1))).Build())
        col.Add(Banner("Saved", Tone.Success).Build())
        col.Add(ProgressBar(0.5, Tone.Info).Build())
        col.Add(Spinner(16.0, "Loading").Build())
        col.Add(EmptyState("No items").Build())
        col.Add(Kbd(Key.K, KeyModifiers.Ctrl).Build())
        col.Add(ActionButton("F# Save", Callback(Action(fun () -> clicks <- clicks + 1)), ButtonVariant.Primary).Build())
        col.Add(Checkbox(enabled, Callback<bool>(Action<bool>(fun v -> enabled <- v)), "F# Check").Build())
        col.Add(ToggleSwitch(enabled, Callback<bool>(Action<bool>(fun v -> enabled <- v)), "F# Switch").Build())
        col.Add(RadioGroup([| RadioOption("a", "Opt A"); RadioOption("b", "Opt B") |], selected, Callback<string>(Action<string>(fun v -> selected <- v))).Build())
        col.Add(ToggleGroup([| ToggleOption("a", "Seg A"); ToggleOption("b", "Seg B") |], selected, Callback<string>(Action<string>(fun v -> selected <- v))).Build())
        col.Add(Stepper([| "One"; "Two" |], 0).Build())
        col.Add(RatingControl(rating, Callback<float>(Action<float>(fun v -> rating <- v))).Build())
        col.Add(FormField("F# Field", TextField("hi", Callback<string>(Action<string>(fun _ -> ()))).Build()).Build())
        col.Add(TextArea("note").Build())
        col.Add(NumberInput(count, Callback<float>(Action<float>(fun v -> count <- v)), Label = "F# Count").Build())
        col.Add(TokenInput([| "t1" |]).Build())
        col.Add(SearchList([| SelectionItem("s1", "First") |]).Build())
        col.Add(Slider(level, Callback<float>(Action<float>(fun v -> level <- v)), Label = "F# Slider", Step = Nullable 0.25).Build())
        col.Add(AppBar("F# AppBar").Build())
        col.Add(ListRow("F# Row").Build())
        col.Add(Disclosure("F# Disclosure", expanded, Callback<bool>(Action<bool>(fun v -> expanded <- v)), Text("Inner")).Build())
        col.Add(TabBar([| NavigationItem("t1", "F# Tab 1"); NavigationItem("t2", "F# Tab 2") |], tab, Callback<string>(Action<string>(fun v -> tab <- v))).Build())
        col.Add(Breadcrumb([| BreadcrumbItem("r", "F# Root"); BreadcrumbItem("c", "F# Leaf") |]).Build())
        col.Add(StatusBar([| StatusBarItem("sb", "F# Ready") |]).Build())
        col.Add(ComboBox([| SelectionItem("c1", "F# Opt 1"); SelectionItem("c2", "F# Opt 2") |], combo, Callback<string>(Action<string>(fun v -> combo <- v)), Label = "F# Combo").Build())
        col.Add(ColorPicker(Color.Rgb(255, 0, 0), Compact = true).Build())
        col.Add(DataGrid<string>([| DataGridColumn<string>("val", "F# Col", Func<string, string>(fun s -> s), Nullable 120.0, Sortable = true) |], [| "Row1" |], Func<string, string>(fun s -> s), OnSortChange = Callback<System.Collections.Generic.IReadOnlyList<DataGridSortColumn>>(Action<System.Collections.Generic.IReadOnlyList<DataGridSortColumn>>(fun s -> sortCount <- s.Count)), Style = Style(Width = Nullable(Length.Px 200.0), Height = Nullable(Length.Px 80.0))).Build())
        col

let rec private findByName (name: string) (node: AccessibilityNode) : AccessibilityNode option =
    if node.Name = name then Some node
    else node.Children |> Seq.tryPick (findByName name)

[<Fact>]
let ``F# can build and activate Wave 1 to Wave 5 widgets`` () =
    use host = new HeadlessHost()
    host.Resize(800, 1200, 800, 1200)
    let a11y = CaptureAccessibility()
    let cell = FSharpWave1Cell()
    let window = Window(Root = cell, AccessibilityAdapter = a11y)
    let _ = window.Attach(host)
    host.SetFocused(true)
    host.RenderFrame(0.016)
    let card = a11y.Tree |> Option.bind (fun t -> findByName "F# Card" t.Root)
    Assert.True(card.IsSome)
    Assert.True(window.PerformAccessibilityAction(card.Value.Id, AccessibilityActionRequest(AccessibilityAction.Activate)))
    host.RenderFrame(0.016)
    Assert.Equal(1, cell.Clicks)
    let check = a11y.Tree |> Option.bind (fun t -> findByName "F# Check" t.Root)
    Assert.True(check.IsSome)
    Assert.True(window.PerformAccessibilityAction(check.Value.Id, AccessibilityActionRequest(AccessibilityAction.Activate)))
    host.RenderFrame(0.016)
    Assert.True(cell.Enabled)
    let optB = a11y.Tree |> Option.bind (fun t -> findByName "Opt B" t.Root)
    Assert.True(optB.IsSome)
    Assert.True(window.PerformAccessibilityAction(optB.Value.Id, AccessibilityActionRequest(AccessibilityAction.Activate)))
    host.RenderFrame(0.016)
    Assert.Equal("b", cell.Selected)
    let slider = a11y.Tree |> Option.bind (fun t -> findByName "F# Slider" t.Root)
    Assert.True(slider.IsSome)
    Assert.True(window.PerformAccessibilityAction(slider.Value.Id, AccessibilityActionRequest(AccessibilityAction.Increment)))
    host.RenderFrame(0.016)
    Assert.Equal(0.75, cell.Level, 4)
    let tab2 = a11y.Tree |> Option.bind (fun t -> findByName "F# Tab 2" t.Root)
    Assert.True(tab2.IsSome)
    Assert.True(window.PerformAccessibilityAction(tab2.Value.Id, AccessibilityActionRequest(AccessibilityAction.Activate)))
    host.RenderFrame(0.016)
    Assert.Equal("t2", cell.Tab)
    let disclosure = a11y.Tree |> Option.bind (fun t -> findByName "F# Disclosure" t.Root)
    Assert.True(disclosure.IsSome)
    Assert.True(window.PerformAccessibilityAction(disclosure.Value.Id, AccessibilityActionRequest(AccessibilityAction.Activate)))
    host.RenderFrame(0.016)
    Assert.True(cell.Expanded)
    let gridCol = a11y.Tree |> Option.bind (fun t -> findByName "F# Col" t.Root)
    Assert.True(gridCol.IsSome)
    Assert.True(window.PerformAccessibilityAction(gridCol.Value.Id, AccessibilityActionRequest(AccessibilityAction.Activate)))
    host.RenderFrame(0.016)
    Assert.Equal(1, cell.SortCount)
