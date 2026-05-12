erconst MODEL_OPTIONS = [
  {
    value: 'googleai/gemini-2.5-pro' as GeminiModel,
    label: 'Gemini 2.5 Pro',
    description: 'Most capable model for complex tasks',
  },
  {
    value: 'googleai/gemini-2.5-flash' as GeminiModel,
    label: 'Gemini 2.5 Flash',
    description: 'Fast and efficient for most tasks',
  },
];


export default function SettingsPage() {

  const selectedModel = MODEL_OPTIONS.find(option => option.value === settings.geminiModel);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Manage your application preferences
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Settings
            </CardTitle>
            <CardDescription>
              Configure your AI model preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gemini-model">Gemini Model</Label>
              <Select
                value={settings.geminiModel}
                onValueChange={handleModelChange}
              >
                <SelectTrigger id="gemini-model">
                  <SelectValue placeholder="Select a Gemini model" />
                </SelectTrigger>
                <SelectContent>
                  {MODEL_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex flex-col">
                        <span className="font-medium">{option.label}</span>
                        <span className="text-sm text-muted-foreground">
                          {option.description}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {/* 删除: */}
              {/* <p className="text-sm text-muted-foreground"> */}
              {/*   {selectedModel && selectedModel.description} */}
              {/* </p> */}
            </div>
          </CardContent>
        </Card>

        // ... rest of the component remains unchanged ...
      </div>
    </div>
  );
}

