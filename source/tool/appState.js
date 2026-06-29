var storage = require('electron-json-storage');
var path = require('path');
var ipc = require('electron').ipcRenderer;

var AppState = {
	UserName: "",
	Password: "",
	AWSAccessKey: "",
	AWSSecretKey: "",
	AWSAccountID: "",
	RememberS3statLogin: false,
	RememberAWSCredentials: false,
	NoCloudfrontSubscriptionUserName: false,
	Account: {},
	BucketNames: [],
	Endpoints: [],
	S3statXML: null,
	ConfigFileName: "s3stat.config",
	ErrorLogFileName: "s3stat_error.txt"
};

AppState.toStorageJSON = function()
{
	var config = {};
	if (AppState.RememberS3statLogin)
	{
		config.UserName = AppState.UserName;
		config.Password = AppState.Password;
	}
	if (AppState.RememberAWSCredentials)
	{
		config.AWSAccessKey = AppState.AWSAccessKey;
		config.AWSSecretKey = AppState.AWSSecretKey;
		config.AWSAccountID = AppState.AWSAccountID;
	}

	config.RememberS3statLogin = AppState.RememberS3statLogin;
	config.RememberAWSCredentials = AppState.RememberAWSCredentials;

	return config;
};

AppState.configureStorage = function()
{
	if (AppState.storageConfigured)
	{
		return;
	}

	var storagePath = "";
	try
	{
		storagePath = ipc.sendSync("get-storage-path");
	}
	catch (error)
	{
		console.log("Unable to get storage path from main process", error);
	}

	if (!storagePath)
	{
		storagePath = path.join(process.cwd(), "storage");
	}

	storage.setDataPath(storagePath);
	AppState.storageConfigured = true;
	console.log("AppState storage path", storage.getDataPath());
};

AppState.save = function(callback)
{
	AppState.configureStorage();
	storage.set(AppState.ConfigFileName, AppState.toStorageJSON(), function(error)
	{
		if (error)
		{
			console.log("Unable to save AppState", error);
		}
		callback && callback(error);
	});
};

AppState.load = function(callback)
{
	AppState.configureStorage();
	storage.has(AppState.ConfigFileName, function(error, hasKey)
	{
		if (error)
		{
			console.log("Unable to check AppState storage", error);
			callback && callback(error);
			return;
		}

		if (hasKey)
		{
			storage.get(AppState.ConfigFileName, function(error, data)
			{
				if (error)
				{
					console.log("Unable to load AppState", error);
				}
				else
				{
					var config = typeof data == "string" ? JSON.parse(data) : data;
					AppState.UserName = config.UserName;
					AppState.Password = config.Password;
					AppState.AWSAccessKey = config.AWSAccessKey;
					AppState.AWSSecretKey = config.AWSSecretKey;
					AppState.AWSAccountID = config.AWSAccountID;
					AppState.RememberS3statLogin = config.RememberS3statLogin;
					AppState.RememberAWSCredentials = config.RememberAWSCredentials;
				}
				callback && callback(error);
			});
		}
		else
		{
			callback && callback();
		}
	});
};

