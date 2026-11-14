export namespace pluginFibber {
    namespace meta {
        let name: string;
    }
    let rules: {
        'no-readonly-widening': import("@typescript-eslint/utils/ts-eslint").RuleModule<"readonlyDropped", never[], unknown, import("@typescript-eslint/utils/ts-eslint").RuleListener>;
        'no-visibility-widening': import("@typescript-eslint/utils/ts-eslint").RuleModule<"visibilityWidened", never[], unknown, import("@typescript-eslint/utils/ts-eslint").RuleListener>;
        'require-comment-bundle-pair': import("@typescript-eslint/utils/ts-eslint").RuleModule<"loneBundle", never[], unknown, import("@typescript-eslint/utils/ts-eslint").RuleListener>;
    };
}
