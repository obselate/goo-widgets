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
    member _.Clicks = clicks
    override _.Build() : Blob =
        let col = Column(Gap = Nullable(Length.Px 8.0))
        col.Add(Card(Title = "F# Card", Content = Badge("3", Tone.Info).Build(), OnClick = Callback(Action(fun () -> clicks <- clicks + 1))).Build())
        col.Add(Banner("Saved", Tone.Success).Build())
        col.Add(ProgressBar(0.5, Tone.Info).Build())
        col.Add(Spinner(16.0, "Loading").Build())
        col.Add(EmptyState("No items").Build())
        col.Add(Kbd(Key.K, KeyModifiers.Ctrl).Build())
        col

let rec private findByName (name: string) (node: AccessibilityNode) : AccessibilityNode option =
    if node.Name = name then Some node
    else node.Children |> Seq.tryPick (findByName name)

[<Fact>]
let ``F# can build and activate Wave 1 widgets`` () =
    use host = new HeadlessHost()
    host.Resize(800, 600, 800, 600)
    let a11y = CaptureAccessibility()
    let cell = FSharpWave1Cell()
    let window = Window(Root = cell, AccessibilityAdapter = a11y)
    let _ = window.Attach(host)
    host.RenderFrame(0.016)
    let card = a11y.Tree |> Option.bind (fun t -> findByName "F# Card" t.Root)
    Assert.True(card.IsSome)
    Assert.True(window.PerformAccessibilityAction(card.Value.Id, AccessibilityActionRequest(AccessibilityAction.Activate)))
    host.RenderFrame(0.016)
    Assert.Equal(1, cell.Clicks)
