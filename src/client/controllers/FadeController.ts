import { Controller, OnStart } from "@flamework/core";
import { Players, TweenService } from "@rbxts/services";

/**
 * Fade — screen fade in/out effect (was Aero/Controllers/Fade in StarterPlayerScripts).
 *
 * TODO: full implementation requires the Fade LocalScript source from
 *       StarterPlayerScripts.rbxm. The below is a best-effort stub.
 */
@Controller()
export class FadeController implements OnStart {
	private playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;
	private fadeFrame: Frame | undefined;

	onStart() {
		// Create a full-screen black frame for fading
		const screenGui = new Instance("ScreenGui");
		screenGui.Name = "FadeGui";
		screenGui.ResetOnSpawn = false;
		screenGui.IgnoreGuiInset = true;
		screenGui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling;
		screenGui.Parent = this.playerGui;

		const frame = new Instance("Frame");
		frame.Name = "FadeFrame";
		frame.Size = new UDim2(1, 0, 1, 0);
		frame.BackgroundColor3 = new Color3(0, 0, 0);
		frame.BorderSizePixel = 0;
		frame.BackgroundTransparency = 1;
		frame.Parent = screenGui;
		this.fadeFrame = frame;
	}

	/** Fade the screen to black over `duration` seconds */
	fadeOut(duration = 0.5): Promise<void> {
		return new Promise((resolve) => {
			if (!this.fadeFrame) { resolve(); return; }
			TweenService.Create(
				this.fadeFrame,
				new TweenInfo(duration, Enum.EasingStyle.Linear),
				{ BackgroundTransparency: 0 },
			).Play();
			task.delay(duration, resolve);
		});
	}

	/** Fade screen back in (clear to transparent) over `duration` seconds */
	fadeIn(duration = 0.5): Promise<void> {
		return new Promise((resolve) => {
			if (!this.fadeFrame) { resolve(); return; }
			TweenService.Create(
				this.fadeFrame,
				new TweenInfo(duration, Enum.EasingStyle.Linear),
				{ BackgroundTransparency: 1 },
			).Play();
			task.delay(duration, resolve);
		});
	}
}
