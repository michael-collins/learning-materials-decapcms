<script setup lang="ts">
import Button from '~/components/ui/button/Button.vue'
import Input from '~/components/ui/input/Input.vue'
import Textarea from '~/components/ui/textarea/Textarea.vue'
import Label from '~/components/ui/label/Label.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardTitle from '~/components/ui/card/CardTitle.vue'
import CardDescription from '~/components/ui/card/CardDescription.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import CardFooter from '~/components/ui/card/CardFooter.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'
import Dialog from '~/components/ui/dialog/Dialog.vue'
import DialogTrigger from '~/components/ui/dialog/DialogTrigger.vue'
import DialogContent from '~/components/ui/dialog/DialogContent.vue'
import DialogHeader from '~/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '~/components/ui/dialog/DialogTitle.vue'
import DialogDescription from '~/components/ui/dialog/DialogDescription.vue'
import Popover from '~/components/ui/popover/Popover.vue'
import PopoverTrigger from '~/components/ui/popover/PopoverTrigger.vue'
import PopoverContent from '~/components/ui/popover/PopoverContent.vue'
import TooltipProvider from '~/components/ui/tooltip/TooltipProvider.vue'
import Tooltip from '~/components/ui/tooltip/Tooltip.vue'
import TooltipTrigger from '~/components/ui/tooltip/TooltipTrigger.vue'
import TooltipContent from '~/components/ui/tooltip/TooltipContent.vue'
import Pagination from '~/components/ui/pagination/Pagination.vue'
import { Plus } from 'lucide-vue-next'

definePageMeta({ layout: 'docs' })
useHead({ title: 'Components · Design system' })

const variants = ['default', 'secondary', 'outline', 'ghost', 'link', 'destructive'] as const
const sizes = ['sm', 'default', 'lg'] as const
const page = ref(2)
const inputValue = ref('Modeling a room')
const notes = ref('')
const selectValue = ref('Intermediate')

const foundationsPrereq = [{ __typename: 'pathways', pathway: 'cgi-foundations' }]

// Rendered from real markdown with <MDC>, exactly as authors write them
const mdcExamples = [
  { name: 'Accordion', source: ':::accordion{title="Troubleshooting"}\nIf the texture looks stretched, check the UV layout for overlapping islands.\n:::' },
  { name: 'Card block', source: ':::card-block{title="Before you start" variant="filled"}\nDuplicate the modeling folder. It becomes your project folder.\n:::' },
  { name: 'Columns', source: ':::columns{count="2"}\n#left\n**Reference.** Collect front, side and top views.\n\n#right\n**Blockout.** Match the silhouette before adding detail.\n:::' },
  { name: 'Content divider', source: '::content-divider{label="Part 2"}\n::' },
]
</script>

<template>
  <DesignShell
    title="Components"
    description="Rendered live from the real components in the current mode. Use the mode toggle above to check dark."
  >
    <DesignSection id="buttons" title="Button" description="components/ui/button — six variants, four sizes (icon is square).">
      <div class="space-y-4 overflow-x-auto rounded-lg border p-6">
        <div v-for="size in sizes" :key="size" class="flex flex-wrap items-center gap-3">
          <code class="w-16 shrink-0 font-mono text-xs text-muted-foreground">{{ size }}</code>
          <Button v-for="v in variants" :key="v" :variant="v" :size="size">{{ v }}</Button>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <code class="w-16 shrink-0 font-mono text-xs text-muted-foreground">icon</code>
          <Button v-for="v in variants.filter(v => v !== 'link')" :key="v" :variant="v" size="icon" :aria-label="`Add (${v})`">
            <Plus class="h-4 w-4" />
          </Button>
          <Button disabled>Disabled</Button>
        </div>
      </div>
    </DesignSection>

    <DesignSection id="badges" title="Badges" description="Pills used in page headers and listings. They are hand-written classes today, not a component (except In development).">
      <div class="flex flex-wrap items-center gap-3 rounded-lg border p-6">
        <span class="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Intermediate</span>
        <span class="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground">Blender</span>
        <span class="inline-flex items-center rounded-full border border-warning/20 bg-warning/10 px-3 py-1 text-xs font-semibold text-warning">Archived</span>
        <InDevelopmentBadge />
        <InDevelopmentBadge size="md" />
      </div>
    </DesignSection>

    <DesignSection id="forms" title="Form controls" description="Input, Textarea and Label from components/ui. Filters use a native select styled to match.">
      <div class="grid gap-6 rounded-lg border p-6 md:grid-cols-2">
        <div class="space-y-2">
          <Label for="demo-input">Exercise title</Label>
          <Input id="demo-input" v-model="inputValue" />
        </div>
        <div class="space-y-2">
          <Label for="demo-select">Level</Label>
          <select id="demo-select" v-model="selectValue" class="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        <div class="space-y-2 md:col-span-2">
          <Label for="demo-notes">Notes</Label>
          <Textarea id="demo-notes" v-model="notes" placeholder="What will you submit this week?" />
        </div>
      </div>
    </DesignSection>

    <DesignSection id="cards" title="Card" description="components/ui/card. Only the lessons page uses it today.">
      <Card class="max-w-md">
        <CardHeader>
          <CardTitle>Modeling the Airline Chair</CardTitle>
          <CardDescription>Exercise · Beginner</CardDescription>
        </CardHeader>
        <CardContent class="text-sm">Model the KEM Weber airline chair from reference images using polygon modeling.</CardContent>
        <CardFooter><Button size="sm">Open exercise</Button></CardFooter>
      </Card>
    </DesignSection>

    <DesignSection id="table" title="Table" description="components/ui/table, as used by content listings.">
      <div class="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead>Course</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell class="font-medium text-primary">Texturing a room</TableCell>
              <TableCell>Intermediate</TableCell>
              <TableCell>DART 303</TableCell>
            </TableRow>
            <TableRow>
              <TableCell class="font-medium text-primary">Baking Normal Maps <InDevelopmentBadge class="ml-2" /></TableCell>
              <TableCell>Advanced</TableCell>
              <TableCell>DART 303</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </DesignSection>

    <DesignSection id="overlays" title="Overlays" description="Dialog, popover and tooltip (radix-vue). Their open animations are inert because tw-animate-css isn't installed.">
      <div class="flex flex-wrap items-center gap-3 rounded-lg border p-6">
        <Dialog>
          <DialogTrigger as-child><Button variant="outline">Open dialog</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request a test-out</DialogTitle>
              <DialogDescription>Ask your instructor to review work that meets the CGI Foundations criteria.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
        <Popover>
          <PopoverTrigger as-child><Button variant="outline">Open popover</Button></PopoverTrigger>
          <PopoverContent class="text-sm">Popovers render inline (no portal), so they pick up book themes.</PopoverContent>
        </Popover>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger as-child><Button variant="outline">Hover for tooltip</Button></TooltipTrigger>
            <TooltipContent>Tooltips are inverted: foreground on background.</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </DesignSection>

    <DesignSection id="pagination" title="Pagination">
      <Pagination v-model:current-page="page" :total-pages="8" />
    </DesignSection>

    <DesignSection id="content" title="Content components" description="Markdown (MDC) components authors can use in content bodies, rendered from the markdown shown. The Callout palette is on the Tokens page.">
      <div class="space-y-4">
        <div v-for="ex in mdcExamples" :key="ex.name" class="grid gap-4 rounded-lg border p-4 lg:grid-cols-2">
          <div>
            <p class="mb-2 text-sm font-semibold">{{ ex.name }}</p>
            <pre class="overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs"><code>{{ ex.source }}</code></pre>
          </div>
          <DesignMdcExample :source="ex.source" class="min-w-0" />
        </div>
        <div class="rounded-lg border p-4">
          <p class="mb-2 text-sm font-semibold">Rubric</p>
          <pre class="mb-4 overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs"><code>::rubric-component{id="exercise"}
::</code></pre>
          <RubricComponent id="exercise" />
        </div>
      </div>
    </DesignSection>

    <DesignSection id="app" title="App components" description="Site components with real data.">
      <div class="rounded-lg border px-6">
        <PrerequisiteSection :prerequisites="foundationsPrereq" />
      </div>
    </DesignSection>
  </DesignShell>
</template>
