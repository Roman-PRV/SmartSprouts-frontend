import { useAppDispatch, useEffect } from "~/libs/hooks/hooks";

import { getEntitlement } from "../../slices/actions";
import { useEntitlement } from "../use-entitlement/use-entitlement.hook";

/**
 * Everything `useEntitlement` reports, plus the request that keeps it current.
 *
 * The shell asks for the entitlement once per session. A screen that prints the
 * counters and only reads would therefore show them as they stood when the
 * session began — so every such screen has to ask again on entry. That was
 * forgotten twice, both times fixed with the same three lines, which is why the
 * three lines live here now.
 *
 * Reading without asking stays possible through `useEntitlement`, and the two
 * are kept apart on purpose: a single hook that quietly fetched would turn
 * every passive reader — a badge in a header, a card that must not cost a
 * request — into another request.
 */
const useEntitlementFetch = (): ReturnType<typeof useEntitlement> => {
	const dispatch = useAppDispatch();

	useEffect(() => {
		void dispatch(getEntitlement());
	}, [dispatch]);

	return useEntitlement();
};

export { useEntitlementFetch };
