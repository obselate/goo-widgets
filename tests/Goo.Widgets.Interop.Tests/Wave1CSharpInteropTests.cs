using Goo;
using Goo.Embedding;
using Goo.Widgets;
using Xunit;
using Blob = Goo.Blob;

namespace Goo.Widgets.Interop.Tests;

file sealed class HeadlessHost : EmbeddedWindowHost
{
    protected override void RequestFrame() { }
}

file sealed class CaptureAccessibility : AccessibilityAdapter
{
    public AccessibilityTree? Tree { get; private set; }
    public void Update(AccessibilityTree tree) => Tree = tree;
}

file sealed class CSharpWave1Cell : Cell
{
    public int Clicks { get; private set; }
    public bool Selected { get; private set; }

    protected override Blob Build() => new Column
    {
        Gap = 8,
        Children =
        [
            new Card
            {
                Title = "C# Card",
                Subtitle = $"Count: {Clicks}",
                HeaderAction = new Badge("New", Tone.Info),
                OnClick = () => Clicks++,
                Content = new Text("Body"),
            },
            new Banner("Ready", Tone.Success),
            new Chip
            {
                Label = "Toggle",
                Selected = Selected,
                OnClick = () => Selected = !Selected,
            },
            new Avatar("CS", 32),
            new ProgressBar(0.6, Tone.Info),
            new Spinner(16, "Working"),
            new Skeleton(SkeletonVariant.Text, 2),
            new EmptyState("Empty", "Nothing here"),
            new Kbd(Key.K, KeyModifiers.Ctrl),
        ]
    };
}

[Collection("GooWindow")]
public sealed class Wave1CSharpInteropTests
{
    [Fact]
    public void AllWave1WidgetsComposeImplicitlyAndTriggerCSharpCellRebuilds()
    {
        using var host = new HeadlessHost();
        host.Resize(800, 600, 800, 600);
        var a11y = new CaptureAccessibility();
        var cell = new CSharpWave1Cell();
        var window = new Window { Root = cell };
        AccessibilityHost.SetAdapter(window, a11y);
        window.Attach(host);
        var dt = TimeSpan.FromMilliseconds(16);
        host.RenderFrame(dt);

        var card = FindByName(a11y.Tree?.Root, "C# Card");
        Assert.NotNull(card);
        Assert.True(AccessibilityHost.PerformAction(window, card!.Id, new AccessibilityActionRequest(AccessibilityAction.Activate)));
        host.RenderFrame(dt);
        Assert.Equal(1, cell.Clicks);
        Assert.NotNull(FindByName(a11y.Tree?.Root, "Count: 1"));

        var derived = new Badge("Beta", Tone.Info) with { Tone = Tone.Warning };
        Assert.Equal(Tone.Warning, derived.Tone);
    }

    private static AccessibilityNode? FindByName(AccessibilityNode? node, string name)
    {
        if (node is null) return null;
        if (node.Name == name || node.Value == name) return node;
        foreach (var child in node.Children)
        {
            var found = FindByName(child, name);
            if (found is not null) return found;
        }
        return null;
    }
}
