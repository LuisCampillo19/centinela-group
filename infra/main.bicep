targetScope = 'resourceGroup'

@description('Región')
param location string = resourceGroup().location
param prefix string = 'centinela'
param deployDocIntelligence bool = false
@description('Azure Static Web Apps solo está disponible en un subconjunto de regiones (no incluye East US). Se despliega ahí independientemente de "location".')
param staticWebAppLocation string = 'eastus2'
@description('Región para Cosmos DB. Separada de "location" porque algunas suscripciones (p. ej. Azure for Students) tienen East US restringido.')
param dataStoreLocation string = 'eastus2'

var suffix = uniqueString(resourceGroup().id)
var tags = { proyecto: 'centinela', entorno: 'dev' }

var storageName = toLower('st${prefix}${take(suffix, 8)}')
var funcName = '${prefix}-func-${suffix}'
var planName = '${prefix}-plan-${suffix}'
var sbName = '${prefix}-sb-${suffix}'
var cosmosName = toLower('${prefix}-cosmos-${suffix}')
var appcfgName = '${prefix}-appcfg-${suffix}'
var docIntelName = '${prefix}-docintel-${suffix}'
var laName = '${prefix}-logs-${suffix}'
var aiName = '${prefix}-appi-${suffix}'
var swaName = '${prefix}-web-${suffix}'

var role = {
  storageBlobDataOwner: 'b7e6dc6d-f1e8-4753-8033-0f276bb0955b'
  storageQueueDataContributor: '974c5e8b-45b9-4653-ba55-5f855dd0fb88'
  serviceBusDataSender: '69a216fc-b8fb-44d8-bc22-1f3c2cd27a39'
  serviceBusDataReceiver: '4f6d3b9b-027b-4f4c-9142-0e5a2a2247e0'
  appConfigDataReader: '516239f1-63e1-4d78-a4de-a74fb236a071'
  cognitiveServicesUser: 'a97b65f3-24c7-4388-baec-2e87135dc908'
}
var cosmosDataContributorRoleId = '00000000-0000-0000-0000-000000000002'

// --- Observabilidad ---
resource logs 'Microsoft.OperationalInsights/workspaces@2022-10-01' = {
  name: laName
  location: location
  tags: tags
  properties: { sku: { name: 'PerGB2018' }, retentionInDays: 30 }
}

resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: aiName
  location: location
  tags: tags
  kind: 'web'
  properties: { Application_Type: 'web', WorkspaceResourceId: logs.id }
}

// --- Storage ---
resource storage 'Microsoft.Storage/storageAccounts@2023-01-01' = {
  name: storageName
  location: location
  tags: tags
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
  properties: { accessTier: 'Hot', minimumTlsVersion: 'TLS1_2', allowBlobPublicAccess: false }
}

resource blobService 'Microsoft.Storage/storageAccounts/blobServices@2023-01-01' = {
  parent: storage
  name: 'default'
}

resource docsContainer 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-01-01' = {
  parent: blobService
  name: 'verification-docs'
  properties: { publicAccess: 'None' }
}

// --- Service Bus ---
resource serviceBus 'Microsoft.ServiceBus/namespaces@2022-10-01-preview' = {
  name: sbName
  location: location
  tags: tags
  sku: { name: 'Standard', tier: 'Standard' }
}

resource txTopic 'Microsoft.ServiceBus/namespaces/topics@2022-10-01-preview' = {
  parent: serviceBus
  name: 'transactions'
  properties: { defaultMessageTimeToLive: 'P1D' }
}

resource scoringSub 'Microsoft.ServiceBus/namespaces/topics/subscriptions@2022-10-01-preview' = {
  parent: txTopic
  name: 'scoring'
  properties: { requiresSession: true, maxDeliveryCount: 5, deadLetteringOnMessageExpiration: true }
}

resource casesQueue 'Microsoft.ServiceBus/namespaces/queues@2022-10-01-preview' = {
  parent: serviceBus
  name: 'cases'
  properties: { maxDeliveryCount: 5, deadLetteringOnMessageExpiration: true }
}

// --- Cosmos DB ---
resource cosmos 'Microsoft.DocumentDB/databaseAccounts@2024-05-15' = {
  name: cosmosName
  location: dataStoreLocation
  tags: tags
  kind: 'GlobalDocumentDB'
  properties: {
    databaseAccountOfferType: 'Standard'
    capabilities: [ { name: 'EnableServerless' } ]
    consistencyPolicy: { defaultConsistencyLevel: 'Session' }
    locations: [ { locationName: dataStoreLocation, failoverPriority: 0, isZoneRedundant: false } ]
  }
}

resource cosmosDb 'Microsoft.DocumentDB/databaseAccounts/sqlDatabases@2024-05-15' = {
  parent: cosmos
  name: 'centinela'
  properties: { resource: { id: 'centinela' } }
}

resource txContainer 'Microsoft.DocumentDB/databaseAccounts/sqlDatabases/containers@2024-05-15' = {
  parent: cosmosDb
  name: 'transactions'
  properties: { resource: { id: 'transactions', partitionKey: { paths: [ '/accountId' ], kind: 'Hash' } } }
}

resource casesContainer 'Microsoft.DocumentDB/databaseAccounts/sqlDatabases/containers@2024-05-15' = {
  parent: cosmosDb
  name: 'cases'
  properties: { resource: { id: 'cases', partitionKey: { paths: [ '/caseId' ], kind: 'Hash' } } }
}

// --- App Configuration ---
resource appConfig 'Microsoft.AppConfiguration/configurationStores@2023-03-01' = {
  name: appcfgName
  location: location
  tags: tags
  sku: { name: 'free' }
}

resource thresholdKey 'Microsoft.AppConfiguration/configurationStores/keyValues@2023-03-01' = {
  parent: appConfig
  name: 'scoring:threshold'
  properties: { value: '60' }
}

// --- Document Intelligence (opcional) ---
resource docIntel 'Microsoft.CognitiveServices/accounts@2023-05-01' = if (deployDocIntelligence) {
  name: docIntelName
  location: location
  tags: tags
  kind: 'FormRecognizer'
  sku: { name: 'S0' }
  properties: { customSubDomainName: docIntelName }
}

// --- Function App ---
resource plan 'Microsoft.Web/serverfarms@2022-09-01' = {
  name: planName
  location: location
  tags: tags
  sku: { name: 'Y1', tier: 'Dynamic' }
  kind: 'functionapp'
  properties: { reserved: true }
}

resource functionApp 'Microsoft.Web/sites@2022-09-01' = {
  name: funcName
  location: location
  tags: tags
  kind: 'functionapp,linux'
  identity: { type: 'SystemAssigned' }
  properties: {
    serverFarmId: plan.id
    reserved: true
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'Node|20'
      minTlsVersion: '1.2'
      appSettings: [
        { name: 'AzureWebJobsStorage', value: 'DefaultEndpointsProtocol=https;AccountName=${storage.name};AccountKey=${listKeys(storage.id, storage.apiVersion).keys[0].value};EndpointSuffix=core.windows.net' }
        { name: 'WEBSITE_CONTENTAZUREFILECONNECTIONSTRING', value: 'DefaultEndpointsProtocol=https;AccountName=${storage.name};AccountKey=${listKeys(storage.id, storage.apiVersion).keys[0].value};EndpointSuffix=core.windows.net' }
        { name: 'WEBSITE_CONTENTSHARE', value: toLower(funcName) }
        { name: 'FUNCTIONS_EXTENSION_VERSION', value: '~4' }
        { name: 'FUNCTIONS_WORKER_RUNTIME', value: 'node' }
        { name: 'APPLICATIONINSIGHTS_CONNECTION_STRING', value: appInsights.properties.ConnectionString }
        { name: 'ServiceBusConnection__fullyQualifiedNamespace', value: '${serviceBus.name}.servicebus.windows.net' }
        { name: 'COSMOS_ENDPOINT', value: cosmos.properties.documentEndpoint }
        { name: 'STORAGE_BLOB_URI', value: storage.properties.primaryEndpoints.blob }
        { name: 'APP_CONFIG_ENDPOINT', value: appConfig.properties.endpoint }
        { name: 'DOCINTEL_ENDPOINT', value: deployDocIntelligence ? docIntel.properties.endpoint : '' }
      ]
      cors: {
        allowedOrigins: [ '*' ]
      }
    }
  }
}

// --- RBAC ---
var pid = functionApp.identity.principalId

resource raBlob 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(storage.id, funcName, role.storageBlobDataOwner)
  scope: storage
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', role.storageBlobDataOwner)
    principalId: pid
    principalType: 'ServicePrincipal'
  }
}

resource raQueue 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(storage.id, funcName, role.storageQueueDataContributor)
  scope: storage
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', role.storageQueueDataContributor)
    principalId: pid
    principalType: 'ServicePrincipal'
  }
}

resource raSbSend 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(serviceBus.id, funcName, role.serviceBusDataSender)
  scope: serviceBus
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', role.serviceBusDataSender)
    principalId: pid
    principalType: 'ServicePrincipal'
  }
}

resource raSbRecv 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(serviceBus.id, funcName, role.serviceBusDataReceiver)
  scope: serviceBus
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', role.serviceBusDataReceiver)
    principalId: pid
    principalType: 'ServicePrincipal'
  }
}

resource raAppCfg 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(appConfig.id, funcName, role.appConfigDataReader)
  scope: appConfig
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', role.appConfigDataReader)
    principalId: pid
    principalType: 'ServicePrincipal'
  }
}

resource raCosmos 'Microsoft.DocumentDB/databaseAccounts/sqlRoleAssignments@2024-05-15' = {
  parent: cosmos
  name: guid(cosmos.id, funcName, cosmosDataContributorRoleId)
  properties: {
    roleDefinitionId: '${cosmos.id}/sqlRoleDefinitions/${cosmosDataContributorRoleId}'
    principalId: pid
    scope: cosmos.id
  }
}

resource raDocIntel 'Microsoft.Authorization/roleAssignments@2022-04-01' = if (deployDocIntelligence) {
  name: guid(docIntel.id, funcName, role.cognitiveServicesUser)
  scope: docIntel
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', role.cognitiveServicesUser)
    principalId: pid
    principalType: 'ServicePrincipal'
  }
}

// --- Static Web App (frontend) ---
resource staticWebApp 'Microsoft.Web/staticSites@2023-01-01' = {
  name: swaName
  location: staticWebAppLocation
  tags: tags
  sku: { name: 'Free', tier: 'Free' }
  properties: {
    buildProperties: {
      skipGithubActionWorkflowGeneration: true
    }
  }
}

output staticWebAppName string = staticWebApp.name
output staticWebAppUrl string = 'https://${staticWebApp.properties.defaultHostname}'
output functionAppName string = functionApp.name
output functionAppUrl string = 'https://${functionApp.properties.defaultHostName}'
output cosmosEndpoint string = cosmos.properties.documentEndpoint
output serviceBusNamespace string = '${serviceBus.name}.servicebus.windows.net'
output appConfigEndpoint string = appConfig.properties.endpoint
