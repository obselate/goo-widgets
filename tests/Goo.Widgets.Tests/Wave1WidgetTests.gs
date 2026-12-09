package Goo.Widgets.Tests

import Goo
import Goo.Widgets
import System
import Xunit

internal class ClickCounterCell : Cell {
    internal var Clicks int32
    internal var Dismissed bool
    internal var Selected bool
    internal var Removed bool
    internal var SelectedAvatar int32 = -1

    protected override func Build() Blob -> Column{
        Gap: 8.0,
        Card{
            Title: "Interactive Card",
            Subtitle: "Click count: ${Clicks}",
            OnClick: () -> {
                Clicks++
            },
            Content: Text("Card body"),
        },
        Banner{
            Title: "Notice",
            Content: Dismissed ? "Gone" : "Visible",
            Tone: Tone.Danger,
            OnDismiss: () -> {
                Dismissed = true
            },
            DismissLabel: "Close notice",
        },
        Chip{
            Label: "Filter",
            Selected: Selected,
            OnClick: () -> {
                Selected = !Selected
            },
            OnRemove: () -> {
                Removed = true
            },
            RemoveLabel: "Remove Filter",
        },
        AvatarGroup{
            Items: []Avatar{Avatar("AA"), Avatar("BB")},
            OnSelect: (idx int32) -> {
                SelectedAvatar = idx
            },
        },
    }
}

@Collection("GooWindow")
public open class Wave1WidgetTests {
    @Fact
    public func CardBuildsStaticGroupOrClickableButtonWithNativeThemeClasses() {
        let staticCard = (
            Card{Title: "Billing", Subtitle: "Monthly", Content: Text("Pro"), Class: "custom-card",}.Build() as Column
        )!!
        Assert.Equal("card custom-card", staticCard.Class)
        Assert.NotNull(staticCard.DefaultStyle)
        Assert.Equal(AccessibilityRole.Group, staticCard.Accessibility?.Role)
        Assert.Equal("Billing", staticCard.Accessibility?.Name)

        let cell = ClickCounterCell()
        using let harness = TestHarness(cell)
        let cardNode = harness.FindByName("Interactive Card")
        Assert.NotNull(cardNode)
        Assert.Equal(AccessibilityRole.Button, cardNode!!.Role)
        Assert.True(harness.Activate("Interactive Card"))
        Assert.Equal(1, cell.Clicks)
        Assert.NotNull(harness.FindByText("Click count: 1"))
    }

    @Fact
    public func DisabledClickableCardRejectsActivation() {
        var clicks = 0
        let root = DelegateCell(
            () -> Card{
                Title: "Locked",
                Disabled: true,
                OnClick: () -> {
                    clicks++
                },
                Content: Text("Body"),
            }
        )
        using let harness = TestHarness(root)
        let node = harness.FindByName("Locked")
        Assert.NotNull(node)
        Assert.True(node!!.Disabled)
        let _ = harness.Activate("Locked")
        Assert.Equal(0, clicks)
    }

    @Fact
    public func ThemeCascadeDoesNotGetClobberedByDefaultStyle() {
        let customTheme = Theme{BackgroundColor: Color.Hex(0x101218), Color: Color.Hex(0xF0F4F8),}
        customTheme.SetClass("card", Style{BackgroundColor: Color.Hex(0x223344), BorderRadius: 16.0})
        let overrideStyle = Style{Padding: 24.0}
        let root = DelegateCell(() -> Column(){Card{Title: "Themed", Content: Text("Inside"), Style: overrideStyle},})
        using let harness = TestHarness(root, customTheme)
        Assert.NotNull(harness.FindByName("Themed"))
        let built = (Card{Title: "Themed", Style: overrideStyle}.Build() as Column)!!
        Assert.Equal("card", built.Class)
        Assert.NotNull(built.DefaultStyle)
        Assert.Null(built.BackgroundColor)
    }

    @Fact
    public func BadgeSupportsDotCountCapStatusAndAnchor() {
        let dot = (Badge{}.Build() as Container)!!
        Assert.True(dot.Accessibility?.Hidden == true)

        let capped = (Badge{Count: 150, MaxCount: 99, Tone: Tone.Info}.Build() as Container)!!
        Assert.Equal("info", capped.Class)
        Assert.Equal("150", capped.Accessibility?.Name)
        Assert.Equal("99+", (capped.Children[0] as Text)!!.Content)

        let anchored = (Badge{Content: "New", Anchor: Text("Inbox")}.Build() as Container)!!
        Assert.Equal(2, anchored.Children.Count)

        let statusCell = DelegateCell(() -> Badge{Status: StatusState.Running, Content: "Building"})
        using let harness = TestHarness(statusCell)
        Assert.NotNull(harness.FindByName("Building"))
    }

    @Fact
    public func BannerSemanticsAndDismissCallbackRebuildOwner() {
        let cell = ClickCounterCell()
        using let harness = TestHarness(cell)
        let alert = harness.FindByRole(AccessibilityRole.Alert)
        Assert.NotNull(alert)
        Assert.Equal(AccessibilityLive.Assertive, alert!!.Live)
        Assert.True(harness.Activate("Close notice"))
        Assert.True(cell.Dismissed)
        Assert.NotNull(harness.FindByText("Gone"))
    }

    @Fact
    public func ChipTogglesSelectionAndInvokesIndependentRemove() {
        let cell = ClickCounterCell()
        using let harness = TestHarness(cell)
        let chip = harness.FindByName("Filter")
        Assert.NotNull(chip)
        Assert.Equal(AccessibilityChecked.False, chip!!.Checked)
        Assert.True(harness.Activate("Filter"))
        Assert.True(cell.Selected)
        Assert.Equal(AccessibilityChecked.True, harness.FindByName("Filter")!!.Checked)
        Assert.True(harness.Activate("Remove Filter"))
        Assert.True(cell.Removed)
    }

    @Fact
    public func AvatarAndAvatarGroupRenderFallbackOverflowAndSelection() {
        let cell = ClickCounterCell()
        using let harness = TestHarness(cell)
        Assert.NotNull(harness.FindByName("AA"))
        Assert.True(harness.Activate("BB"))
        Assert.Equal(1, cell.SelectedAvatar)

        let group = (AvatarGroup{Items: []Avatar{Avatar("A"), Avatar("B"), Avatar("C")}, Max: 2,}.Build() as Row)!!
        Assert.Equal(3, group.Children.Count)
    }

    @Fact
    public func ProgressBarClampsValueAndExposesRange() {
        let over = (ProgressBar(2.5, Tone.Success).Build() as Container)!!
        Assert.Equal(1.0, over.Accessibility?.Range?.Now)
        let nan = (ProgressBar(Double.NaN).Build() as Container)!!
        Assert.Equal(0.0, nan.Accessibility?.Range?.Now)
        let half = (ProgressBar{Value: 0.5, ValueText: "50%", AccessibilityName: "Upload"}.Build() as Container)!!
        Assert.Equal(AccessibilityRole.ProgressBar, half.Accessibility?.Role)
        Assert.Equal("50%", half.Accessibility?.Range?.Text)
    }

    @Fact
    public func SpinnerAndSkeletonMountAnimateAndDisposeCleanly() {
        let root = DelegateCell(
            () -> Column{
                Gap: 8.0,
                Spinner{Variant: SpinnerVariant.Ring, Size: 20.0, Label: "Loading ring"},
                Spinner{Variant: SpinnerVariant.Bars, Size: 20.0, Label: "Loading bars"},
                Skeleton{Variant: SkeletonVariant.Text, Lines: 3, AccessibilityName: "Loading article"},
                Skeleton{Variant: SkeletonVariant.Circle, Size: 32.0},
            }
        )
        using let harness = TestHarness(root)
        Assert.NotNull(harness.FindByName("Loading ring"))
        Assert.NotNull(harness.FindByName("Loading bars"))
        Assert.NotNull(harness.FindByName("Loading article"))
        for _ in 0 ... 5 {
            harness.Step(0.016)
        }
        Assert.Equal(1, root.BuildCount)
    }

    @Fact
    public func EmptyStateAndKbdFormatAcrossPlatforms() {
        let empty = DelegateCell(() -> EmptyState("No tasks", "Create a task to begin."))
        using let harness = TestHarness(empty)
        let heading = harness.FindByRole(AccessibilityRole.Heading)
        Assert.NotNull(heading)
        Assert.Equal("No tasks", heading!!.Name)
        Assert.Equal(2, heading!!.Level)

        Assert.Equal("Ctrl+Shift+K", Kbd.Format(Key.K, KeyModifiers.Ctrl | KeyModifiers.Shift, KbdPlatform.Linux))
        Assert.Equal("⌃⇧K", Kbd.Format(Key.K, KeyModifiers.Ctrl | KeyModifiers.Shift, KbdPlatform.MacOS))
        let kbd = (Kbd(Key.Escape, KeyModifiers.None).Build() as Row)!!
        Assert.Equal("Esc", kbd.Accessibility?.Name)
    }
}
