local Players = game:GetService('Players')
local Types = {"CTF"}
local Event_WAIT_TIME = 1800


repeat task.wait(Event_WAIT_TIME)

    local EventChosen = Types[math.random(1,#Types)]
    local PlayersEntered = Players:GetPlayers()
    script.Parent["Automated Events"]:Fire(EventChosen,PlayersEntered)

until nil