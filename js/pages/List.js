import { store } from "../main.js";
import { embed } from "../util.js";
import { score } from "../score.js";
import { fetchEditors, fetchList } from "../content.js";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js";

const roleIconMap = {
    owner: "crown",
    admin: "user-gear",
    helper: "user-shield",
    dev: "code",
    trial: "user-lock",
};

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <table class="list" v-if="list">
                    <tr v-for="([level, err], i) in list">
                        <td class="rank">
                            <p v-if="i + 1 <= 150" class="type-label-lg">#{{ i + 1 }}</p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td class="level" :class="{ 'active': selected == i, 'error': !level }">
                            <button @click="selected = i">
                                <span class="type-label-lg">{{ level?.name || \`Error (\${err}.json)\` }}</span>
                            </button>
                        </td>
                    </tr>
                </table>
            </div>
            <div class="level-container">
                <div class="level" v-if="level">
                    <h1>{{ level.name }}</h1>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier"></LevelAuthors>
                    <iframe class="video" id="videoframe" :src="video" frameborder="0"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">Points when completed</div>
                            <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">ID</div>
                            <p>{{ level.id }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">FPS</div>
                            <p>{{ level.fps }}</p>
                        </li>
                        <li>
                            <div class="type-title-sm">Handcam</div>
                            <p>{{ level.handcam || 'Not Required' }}</p>
                        </li>
                    </ul>
                    <h2>Records</h2>
                    <p v-if="selected + 1 <= 75"><strong>{{ level.percentToQualify }}%</strong> or better to qualify</p>
                    <p v-else-if="selected +1 <= 150"><strong>100%</strong> or better to qualify</p>
                    <p v-else>This level does not accept new records.</p>
                    <table class="records">
                        <tr v-for="record in level.records" class="record">
                            <td class="percent">
                                <p>{{ record.percent }}%</p>
                            </td>
                            <td class="user">
                                <a :href="record.link" target="_blank" class="type-label-lg">{{ record.user }}</a>
                            </td>
                            <td class="mobile">
                                <img v-if="record.mobile" :src="\`/assets/phone-landscape\${store.dark ? '-dark' : ''}.svg\`" alt="Mobile">
                            </td>
                            <td class="hz">
                                <p>{{ record.hz }}</p>
                            </td>
                        </tr>
                    </table>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>list staff fucked up bad. please notify them</p>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <div class="og">
                        <p class="type-label-md">Website layout made by <a href="https://tsl.pages.dev/" target="_blank">TheShittyList</a></p>
                    </div>
                    <div class="og2">
                        <p class="type-label-md">Packs shamelessly stolen from <a href="https://consistencychallenge.pages.dev/" target="_blank">Consistency Challenge List</a></p>
                    </div>
                    <template v-if="editors">
                        <h3>List Editors</h3>
                        <ol class="editors">
                            <li v-for="editor in editors">
                                <img :src="\`/assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <a v-if="editor.link" class="type-label-lg link" target="_blank" :href="editor.link">{{ editor.name }}</a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    </template>
                    <h3>Submission Requirements</h3>
                    <p>
                        Almost all the difficulty of the level must come from the spam part. However, you're allowed to put a timing/frame perfect at the end or beginning. You <span style="color: red;">CANNOT</span> put an entire gameplay before or after the spam (Example: Goober Madness, it's Goober Pepino then the entire level of Stereo Madness)
                    </p>
                    <p>
                        A maximum of 2 inputs is allowed.
                    </p>
                    <p>
                        Rebinding is allowed as long as its 1 or 2 keys.
                    </p>
                    <p>
                        All original verifications and completions must be done using alter-jitter. See all alter-jitter methods in #altjitter-methods in our discord server. (This means Command Prompt and some other very high cps levels like Spam Deity, which were done on Alternating are not allowed)
                    </p>
                    <p>
                        The lowest respawn time is 0.5 seconds. (Turn on Enable Fast Reset in game settings)
                    </p>
                    <p>
                        All records and verifications must be done on uncapped devices. Check <a href="https://clickspeedtester.com/keyboard-latency-test/" style="color: #00c8ff;" style="text-decoration: underline;" target="_blank">this</a> website and try to get the shortest keypress possible (Uncapped devices have a debounce delay of 10ms and less).
                    </p>
                    <p>
                        All levels must be beaten on their listed FPS. Physics bypass can only be used for framerates 240 and under. For 2.1 levels, any fps in range 59-360 is allowed. 240/360 levels are allowed to be beaten with CBF. CBF is its own framerate.
                    </p>
                    <p>
                        Handcam is required for completions/verifications for top 20 levels including ALL UFO stamina levels to prevent hand swapping.
                    </p>
                    <p>
                        Hand swapping is <span style="color: red;">NOT</span> allowed. It means quickly switching your right arm jitter to the left arm in the middle of the level (MOSTLY in UFO stamina levels). Basically for example, around 60% of the level, your right arm gets tired of jittering for too long, so you quickly switch to jittering your left arm. The purpose is to test how long your one arm can last, not just switching it.
                    </p>
                    <p>
                        There is no time limit for levels.
                    </p>
                    <p>
                        Have common sense please.
                    </p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],
        editors: [],
        loading: true,
        selected: 0,
        errors: [],
        roleIconMap,
        store
    }),
    computed: {
        level() {
            return this.list[this.selected][0];
        },
        video() {
            if (!this.level.showcase) {
                return embed(this.level.verification);
            }

            return embed(
                this.toggledShowcase
                    ? this.level.showcase
                    : this.level.verification
            );
        },
    },
    async mounted() {
        // Hide loading spinner
        this.list = await fetchList();
        this.editors = await fetchEditors();

        // Error handling
        if (!this.list) {
            this.errors = [
                "Failed to load the list. Please notify list staff.",
            ];
        } else {
            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => {
                        return `Failed to load the level. (${err}.json)`;
                    })
            );
            if (!this.editors) {
                this.errors.push("Failed to load list editors.");
            }
        }

        this.loading = false;
    },
    methods: {
        embed,
        score,
    },
};
