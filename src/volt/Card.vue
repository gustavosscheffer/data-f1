<template>
    <Card
        unstyled
        :pt="theme"
        :ptOptions="{
            mergeProps: ptViewMerge
        }"
    >
        <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
            <slot :name="slotName" v-bind="slotProps ?? {}" />
        </template>
    </Card>
</template>

<script setup lang="ts">
import Card, { type CardPassThroughOptions, type CardProps } from 'primevue/card';
import { ref } from 'vue';
import { ptViewMerge } from './utils';

interface Props extends /* @vue-ignore */ CardProps {}
defineProps<Props>();

const theme = ref<CardPassThroughOptions>({
    root: `chamfer flex min-w-0 flex-col rounded-sm
        bg-surface-0 dark:bg-surface-900
        text-surface-700 dark:text-surface-0
        border border-surface-200 dark:border-surface-800`,
    header: ``,
    body: `p-3 sm:p-5 flex flex-col gap-2`,
    caption: `flex flex-col gap-2`,
    title: `flex items-center gap-2 font-display text-xl font-bold uppercase tracking-wide text-surface-900 dark:text-surface-0
        before:block before:h-5 before:w-1 before:bg-primary before:content-['']`,
    subtitle: `text-surface-500 dark:text-surface-400`,
    content: ``,
    footer: ``
});
</script>
