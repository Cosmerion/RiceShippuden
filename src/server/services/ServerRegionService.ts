import { Service, OnStart } from "@flamework/core";
import { HttpService, ReplicatedStorage } from "@rbxts/services";

interface IpApiResponse {
	countryCode: string;
	region: string;
	timezone: string;
}

@Service()
export class ServerRegionService implements OnStart {
	onStart() {
		const remote = ReplicatedStorage.WaitForChild("Remotes")
			.WaitForChild("GetServerRegion") as RemoteFunction;

		remote.OnServerInvoke = (_player: Player): string => {
			try {
				const info = HttpService.GetAsync("http://ip-api.com/json/");
				const decoded = HttpService.JSONDecode(info) as IpApiResponse;
				if (decoded?.countryCode && decoded?.region && decoded?.timezone) {
					return `${decoded.countryCode}-${decoded.region} (${decoded.timezone})`;
				}
			} catch {
				// HTTP request failed
			}
			return "Error";
		};
	}
}
