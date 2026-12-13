import { config } from "~/libs/modules/config/config";
import { http } from "~/libs/modules/http/http";
import { storage } from "~/libs/modules/storage/storage";

import { ProfileApi } from "./profile.api";

const profileApi = new ProfileApi({
	baseUrl: config.ENV.API.ORIGIN_URL,
	http,
	storage,
});

// No components here: `useProfileFetch` loads this barrel from `~/libs/hooks/hooks`,
// which nearly every module imports, and a component would pull the shared
// component barrel into their import cycles. Import them from
// `./components/components` instead.
export { profileApi };
export {
	type ConsentStateResponseDto,
	type UpdatePasswordRequestDto,
	type UserProfileDto,
} from "./libs/types/types";
export { updatePasswordValidationSchema } from "./libs/validation-schemas/validation-schemas";
export { fetchProfile, updatePassword } from "./slices/actions";
export { reducer } from "./slices/profile.slice";
