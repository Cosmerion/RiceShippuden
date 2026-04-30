import { Service } from "@flamework/core";
import { HttpService } from "@rbxts/services";

@Service()
export class WebhookService {
	send(url: string, message: string): void {
		const data = HttpService.JSONEncode({ content: message });
		task.spawn(() => {
			for (let i = 1; i <= 5; i++) {
				const [success, err] = pcall(() => {
					HttpService.PostAsync(url, data);
				});
				if (!success) {
					warn(`[${url}]: Webhook error: ${err}`);
					task.wait(i * 2);
				} else {
					break;
				}
			}
		});
	}
}
