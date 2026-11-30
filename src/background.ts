// about:config
// browser.tabs.closeWindowWithLastTab = false
// or suffering

interface Workspaces {
	tab_counts: number[];
	relative_focus_index: number[];
	active: number;
}

let workspaces: Workspaces = get_default_workspaces();
initial_storage_check().catch(console.error);

function get_default_workspaces(): Workspaces {
	return {
		tab_counts: new Array<number>(10).fill(0),
		relative_focus_index: new Array<number>(10).fill(0),
		active: 1,
	};
}

function hasSameSchema<T>(a: T, b: unknown): b is T {
	if (typeof a !== typeof b) return false;
	if (typeof a === "object") {
		if (a === null || b === null) return a === b;
		if (a instanceof Date) {
			return b instanceof Date && a.getTime() === b.getTime();
		}
		if (Array.isArray(a)) {
			return (
				Array.isArray(b) &&
				a.length === b.length &&
				a.every((val, index) => hasSameSchema(val, b[index]))
			);
		}
		if (Array.isArray(b) || b instanceof Date) return false;
		const aRecord = a as Record<string, unknown>;
		const bRecord = b as Record<string, unknown>;
		if (Object.keys(aRecord).length !== Object.keys(bRecord).length) {
			return false;
		}
		return Object.entries(aRecord).every(
			([key, val]) =>
				Object.hasOwn(bRecord, key) && hasSameSchema(val, bRecord[key]),
		);
	}
	return true;
}

async function initial_storage_check(): Promise<void> {
	const received_workspaces = await browser.storage.local.get(["workspaces"]);
	const stored_workspaces: unknown = received_workspaces.workspaces;
	if (hasSameSchema(workspaces, stored_workspaces)) {
		workspaces = stored_workspaces;
		console.log("schema same");
	} else {
		await browser.storage.local.set({ workspaces });
		console.log("schema differs!");
	}
}

function is_number(value: string): boolean {
	return !Number.isNaN(Number.parseInt(value, 10));
}

browser.commands.onCommand.addListener(async (command) => {
	if (is_number(command)) {
		await workspace_schtick(Number.parseInt(command, 10));
	}

	switch (command) {
		case "show-all-tabs":
			await show_all_tabs();
			break;
	}

	await browser.storage.local.set({ workspaces });
});

function get_tab_ids(tabs: browser.tabs.Tab[]): number[] {
	return tabs
		.map((tab) => tab.id)
		.filter((id): id is number => id !== undefined);
}

async function workspace_schtick(next_workspace: number): Promise<void> {
	const active_workspace = workspaces.active;
	if (next_workspace === active_workspace) return;

	const next_workspace_length = workspaces.tab_counts[next_workspace];
	if (next_workspace_length === undefined) return;

	const visible_tabs = await get_visible_tabs();
	const visible_tab_ids = get_tab_ids(visible_tabs);
	const visible_tab_count = visible_tabs.length;

	const relative_focused_tab_index = visible_tabs.findIndex(
		(tab) => tab.active === true,
	);

	const current_workspace_start =
		get_start_index_of_workspace(active_workspace);
	await browser.tabs.move(visible_tab_ids, { index: current_workspace_start });

	workspaces.relative_focus_index[active_workspace] =
		relative_focused_tab_index;
	workspaces.tab_counts[active_workspace] = visible_tab_count;
	workspaces.active = next_workspace;

	// round two
	if (next_workspace_length === 0) {
		const new_tab = await browser.tabs.create({});
		if (new_tab.id !== undefined) {
			await browser.tabs.move(new_tab.id, { index: -1 });
		}
		workspaces.tab_counts[next_workspace] = 1;
	} else {
		const next_workspace_start = get_start_index_of_workspace(next_workspace);
		const next_workspace_end = next_workspace_start + next_workspace_length;
		const next_workspace_tabs = await get_tabs_by_index(
			next_workspace_start,
			next_workspace_end,
		);
		const next_workspace_tab_ids = get_tab_ids(next_workspace_tabs);
		const next_workspace_focused_tab_index =
			workspaces.relative_focus_index[next_workspace] ?? 0;

		await browser.tabs.move(next_workspace_tab_ids, { index: -1 });
		await browser.tabs.show(next_workspace_tab_ids);

		const focused_tab_id =
			next_workspace_tab_ids[next_workspace_focused_tab_index];
		if (focused_tab_id !== undefined) {
			await browser.tabs.update(focused_tab_id, { active: true });
		}
	}

	// finishing
	await browser.tabs.hide(visible_tab_ids);
}

async function get_visible_tabs(): Promise<browser.tabs.Tab[]> {
	const tabs = await browser.tabs.query({ currentWindow: true });
	return tabs.filter((tab) => tab.hidden === false);
}

function get_start_index_of_workspace(target: number): number {
	return workspaces.tab_counts.slice(0, target).reduce((a, b) => a + b, 0);
}

async function get_tabs_by_index(
	start: number,
	end: number,
): Promise<browser.tabs.Tab[]> {
	const all_tabs = await browser.tabs.query({ currentWindow: true });
	return all_tabs.filter((tab) => tab.index >= start && tab.index < end);
}

// extra util hotkey
async function show_all_tabs(): Promise<void> {
	const all_tabs = await browser.tabs.query({ currentWindow: true });
	const all_tab_ids = get_tab_ids(all_tabs);

	const visible_tabs = all_tabs.filter((tab) => tab.hidden === false);
	const visible_tab_ids = get_tab_ids(visible_tabs);

	const active_workspace_start_index = get_start_index_of_workspace(
		workspaces.active,
	);

	await browser.tabs.move(visible_tab_ids, {
		index: active_workspace_start_index,
	});
	await browser.tabs.show(all_tab_ids);

	workspaces = get_default_workspaces();
}
